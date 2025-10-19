import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile } from 'firebase/auth';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { setUser, setLoading, setError } from '../store/slices/authSlice';
import { getUserPitches } from '../services/pitchService';
import './Profile.css';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [userStats, setUserStats] = useState({
    totalPitches: 0,
    favorites: 0,
    joinedDate: ''
  });
  
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (user) {
      loadUserData();
      loadUserStats();
    }
  }, [user]);

  const loadUserData = () => {
    setFormData(prev => ({
      ...prev,
      displayName: user.displayName || '',
      email: user.email || ''
    }));
  };

  const loadUserStats = async () => {
    try {
      const pitches = await getUserPitches(user.uid);
      const favorites = pitches.filter(pitch => pitch.isFavorite).length;
      
      // Get user join date from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const userData = userDoc.data();
      
      setUserStats({
        totalPitches: pitches.length,
        favorites: favorites,
        joinedDate: userData?.createdAt?.toDate().toLocaleDateString() || 'Recent'
      });
    } catch (error) {
      console.error('Error loading user stats:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    dispatch(setLoading(true));
    
    try {
      // Update profile in Firebase Auth
      await updateProfile(auth.currentUser, {
        displayName: formData.displayName
      });
      
      // Update user document in Firestore
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: formData.displayName,
        updatedAt: new Date()
      });
      
      // Update Redux store
      dispatch(setUser({
        ...user,
        displayName: formData.displayName
      }));
      
      setIsEditing(false);
      dispatch(setError(null));
    } catch (error) {
      dispatch(setError(error.message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      dispatch(setError("New passwords don't match"));
      return;
    }
    
    // Note: Firebase requires reauthentication for password updates
    // This is a simplified version - in production, you'd need to implement reauth
    dispatch(setError('Password update requires reauthentication. Please sign out and sign in again to change password.'));
  };

  const tabs = [
    { id: 'profile', label: 'Profile Settings', icon: '👤' },
   
    { id: 'stats', label: 'Statistics', icon: '📊' }
  ];

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <h1>Account Settings</h1>
          <p className="urdu-welcome">آپ کے پروفائل کی ترتیبات</p>
        </div>

        <div className="profile-layout">
          {/* Sidebar */}
          <div className="profile-sidebar">
            <div className="user-summary">
              <div className="avatar">
                {user?.displayName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <h3>{user?.displayName || 'User'}</h3>
              <p>{user?.email}</p>
              <div className="member-since">
                Member since: {userStats.joinedDate}
              </div>
            </div>

            <nav className="sidebar-nav">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span className="nav-icon">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="profile-content">
            {activeTab === 'profile' && (
              <div className="profile-tab">
                <div className="tab-header">
                  <h2>Profile Information</h2>
                  <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className="edit-toggle-btn"
                  >
                    {isEditing ? 'Cancel' : 'Edit Profile'}
                  </button>
                </div>

                <form onSubmit={handleProfileUpdate} className="profile-form">
                  <div className="form-group">
                    <label htmlFor="displayName">Full Name</label>
                    <input
                      type="text"
                      id="displayName"
                      name="displayName"
                      value={formData.displayName}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={isEditing ? 'editable' : ''}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      disabled
                      className="disabled"
                    />
                    <small>Email cannot be changed</small>
                  </div>

                  {isEditing && (
                    <button type="submit" className="save-btn">
                      💾 Save Changes
                    </button>
                  )}
                </form>

                <div className="profile-tips">
                  <h4>💡 Profile Tips</h4>
                  <ul>
                    <li>Use your real name for better recognition</li>
                    <li>Keep your profile information updated</li>
                    <li>Your email is used for important notifications</li>
                  </ul>
                  <p className="urdu-tip">
                    <strong>Roman Urdu:</strong> "Apna asli naam istemal karein behtar pehchaan ke liye"
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="security-tab">
                <h2>Security Settings</h2>
                <p className="security-description">
                  Manage your password and account security settings.
                </p>

                <form onSubmit={handlePasswordUpdate} className="security-form">
                  <div className="form-group">
                    <label htmlFor="currentPassword">Current Password</label>
                    <input
                      type="password"
                      id="currentPassword"
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleInputChange}
                      placeholder="Enter current password"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="newPassword">New Password</label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleInputChange}
                      placeholder="Enter new password"
                      minLength="6"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm New Password</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Confirm new password"
                      minLength="6"
                    />
                  </div>

                  <button type="submit" className="update-password-btn">
                    🔒 Update Password
                  </button>
                </form>

                <div className="security-notes">
                  <h4>Security Notes</h4>
                  <ul>
                    <li>Use a strong, unique password</li>
                    <li>Never share your password with anyone</li>
                    <li>Consider changing your password regularly</li>
                  </ul>
                  <p className="urdu-security">
                    <strong>Roman Urdu Tip:</strong> "Mazboot password istemal karein aur kisi ko na batayein"
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'stats' && (
              <div className="stats-tab">
                <h2>Your PitchCraft Statistics</h2>
                
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon total">📊</div>
                    <div className="stat-info">
                      <h3>{userStats.totalPitches}</h3>
                      <p>Total Pitches Created</p>
                    </div>
                  </div>
                  
                  <div className="stat-card">
                    <div className="stat-icon favorites">⭐</div>
                    <div className="stat-info">
                      <h3>{userStats.favorites}</h3>
                      <p>Favorite Pitches</p>
                    </div>
                  </div>
                  
                  <div className="stat-card">
                    <div className="stat-icon success">🚀</div>
                    <div className="stat-info">
                      <h3>{userStats.totalPitches}</h3>
                      <p>Projects Started</p>
                    </div>
                  </div>
                </div>

                <div className="achievements">
                  <h3>Your Achievements</h3>
                  <div className="achievement-list">
                    <div className={`achievement ${userStats.totalPitches >= 1 ? 'unlocked' : 'locked'}`}>
                      <span className="achievement-icon">
                        {userStats.totalPitches >= 1 ? '🎯' : '🔒'}
                      </span>
                      <div className="achievement-info">
                        <h4>First Pitch</h4>
                        <p>Create your first startup pitch</p>
                      </div>
                    </div>
                    
                    <div className={`achievement ${userStats.totalPitches >= 5 ? 'unlocked' : 'locked'}`}>
                      <span className="achievement-icon">
                        {userStats.totalPitches >= 5 ? '🔥' : '🔒'}
                      </span>
                      <div className="achievement-info">
                        <h4>Pitch Pro</h4>
                        <p>Create 5 different pitches</p>
                      </div>
                    </div>
                    
                    <div className={`achievement ${userStats.favorites >= 3 ? 'unlocked' : 'locked'}`}>
                      <span className="achievement-icon">
                        {userStats.favorites >= 3 ? '⭐' : '🔒'}
                      </span>
                      <div className="achievement-info">
                        <h4>Star Collector</h4>
                        <p>Mark 3 pitches as favorites</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="activity-summary">
                  <h3>Recent Activity</h3>
                  <div className="activity-list">
                    <div className="activity-item">
                      <span className="activity-icon">🚀</span>
                      <div className="activity-details">
                        <p>Joined PitchCraft</p>
                        <span className="activity-date">{userStats.joinedDate}</span>
                      </div>
                    </div>
                    <div className="activity-item">
                      <span className="activity-icon">💡</span>
                      <div className="activity-details">
                        <p>Created {userStats.totalPitches} pitches</p>
                        <span className="activity-date">Ongoing</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;