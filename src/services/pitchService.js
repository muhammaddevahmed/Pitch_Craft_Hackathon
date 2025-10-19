import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc,
  query,
  where,
  orderBy,
  getDocs 
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { showSuccess, showError, NOTIFICATION_MESSAGES } from '../utils/notificationUtils';

// Save pitch to Firestore
export const savePitch = async (pitchData) => {
  try {
    const docRef = await addDoc(collection(db, 'pitches'), {
      ...pitchData,
      createdAt: new Date().toISOString(), // Use ISO string
      updatedAt: new Date().toISOString()   // Use ISO string
    });
    
    showSuccess(NOTIFICATION_MESSAGES.PITCH_SAVED);
    return docRef.id;
  } catch (error) {
    console.error('Error saving pitch:', error);
    showError(NOTIFICATION_MESSAGES.ERROR_GENERIC);
    throw error;
  }
};

// Get user's pitches
export const getUserPitches = async (userId) => {
  try {
    const pitchesRef = collection(db, 'pitches');
    
    // Try the optimized query first (with orderBy)
    let pitchesData = [];
    
    try {
      const q = query(
        pitchesRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      pitchesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
    } catch (indexError) {
      // If index error, fall back to simple query
      console.log('Index not ready, using fallback query',indexError);
      const simpleQuery = query(
        pitchesRef,
        where('userId', '==', userId)
      );
      
      const querySnapshot = await getDocs(simpleQuery);
      pitchesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort manually on client side
      pitchesData.sort((a, b) => {
        const dateA = getDateFromPitch(a);
        const dateB = getDateFromPitch(b);
        return dateB - dateA; // Descending order (newest first)
      });
    }
    
    return pitchesData;
  } catch (error) {
    console.error('Error fetching pitches:', error);
    
    // If it's an index error, show a helpful message
    if (error.code === 'failed-precondition') {
      showError('Database index is being created. Please try again in a moment.');
    } else {
      showError(NOTIFICATION_MESSAGES.ERROR_NETWORK);
    }
    
    throw error;
  }
};

// Helper function to safely get date from pitch
const getDateFromPitch = (pitch) => {
  if (!pitch.createdAt) return new Date(0);
  
  try {
    // If it's a Firestore timestamp
    if (pitch.createdAt.toDate && typeof pitch.createdAt.toDate === 'function') {
      return pitch.createdAt.toDate();
    }
    // If it's an ISO string
    if (typeof pitch.createdAt === 'string') {
      return new Date(pitch.createdAt);
    }
    // If it's already a Date object
    if (pitch.createdAt instanceof Date) {
      return pitch.createdAt;
    }
    
    return new Date(0);
  } catch (error) {
    console.error('Date parsing error:', error);
    return new Date(0);
  }
};

// Get single pitch by ID
export const getPitchById = async (pitchId) => {
  try {
    const docRef = doc(db, 'pitches', pitchId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      };
    } else {
      showError('Pitch not found');
      throw new Error('Pitch not found');
    }
  } catch (error) {
    console.error('Error fetching pitch:', error);
    showError(NOTIFICATION_MESSAGES.ERROR_GENERIC);
    throw error;
  }
};

// Update pitch
export const updatePitch = async (pitchId, updates) => {
  try {
    const docRef = doc(db, 'pitches', pitchId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date().toISOString() // Use ISO string
    });
    
    showSuccess(NOTIFICATION_MESSAGES.PITCH_UPDATED);
  } catch (error) {
    console.error('Error updating pitch:', error);
    showError(NOTIFICATION_MESSAGES.ERROR_GENERIC);
    throw error;
  }
};

// Delete pitch
export const deletePitch = async (pitchId) => {
  try {
    const docRef = doc(db, 'pitches', pitchId);
    await deleteDoc(docRef);
    
    showSuccess(NOTIFICATION_MESSAGES.PITCH_DELETED);
  } catch (error) {
    console.error('Error deleting pitch:', error);
    showError(NOTIFICATION_MESSAGES.ERROR_GENERIC);
    throw error;
  }
};

// Toggle favorite status
export const toggleFavorite = async (pitchId, isFavorite) => {
  try {
    const docRef = doc(db, 'pitches', pitchId);
    await updateDoc(docRef, {
      isFavorite: isFavorite,
      updatedAt: new Date().toISOString() // Use ISO string
    });
    
    const message = isFavorite ? 'Added to favorites' : 'Removed from favorites';
    showSuccess(message);
  } catch (error) {
    console.error('Error toggling favorite:', error);
    showError(NOTIFICATION_MESSAGES.ERROR_GENERIC);
    throw error;
  }
};