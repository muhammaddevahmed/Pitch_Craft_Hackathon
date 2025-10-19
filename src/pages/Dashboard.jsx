import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { showError, showInfo } from '../utils/notificationUtils';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [pitches, setPitches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    recent: 0,
    favorites: 0
  });

  useEffect(() => {
    if (user) {
      fetchUserPitches();
    }
  }, [user]);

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

  // Helper function to format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Recent';
    
    try {
      // If it's a Firestore timestamp (has toDate method)
      if (dateString.toDate && typeof dateString.toDate === 'function') {
        return dateString.toDate().toLocaleDateString();
      }
      // If it's an ISO string
      if (typeof dateString === 'string') {
        return new Date(dateString).toLocaleDateString();
      }
      // If it's already a Date object
      if (dateString instanceof Date) {
        return dateString.toLocaleDateString();
      }
      
      return 'Recent';
    } catch (error) {
      console.error('Date formatting error:', error);
      return 'Recent';
    }
  };

  const fetchUserPitches = async () => {
    if (!user) return;
    
    setLoading(true);
    
    try {
      const pitchesRef = collection(db, 'pitches');
      
      // Try the optimized query first (with orderBy)
      let pitchesData = [];
      
      try {
        const q = query(
          pitchesRef,
          where('userId', '==', user.uid),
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
          where('userId', '==', user.uid)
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
      
      setPitches(pitchesData);
      
      // Calculate stats
      const total = pitchesData.length;
      const recent = pitchesData.filter(pitch => {
        const pitchDate = getDateFromPitch(pitch);
        const daysAgo = (new Date() - pitchDate) / (1000 * 60 * 60 * 24);
        return daysAgo <= 7;
      }).length;
      
      const favorites = pitchesData.filter(pitch => pitch.isFavorite).length;
      
      setStats({ total, recent, favorites });
      
    } catch (error) {
      console.error('Error fetching pitches:', error);
      
      if (error.code === 'failed-precondition') {
        showError('Database index is being created. Please refresh in a moment.');
      } else if (error.code === 'permission-denied') {
        showError('Permission denied. Please make sure you are logged in.');
      } else {
        showError('Failed to load your pitches. Please try again.');
      }
      
      // Set empty state on error
      setPitches([]);
      setStats({ total: 0, recent: 0, favorites: 0 });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchUserPitches();
  };

  // PDF Export Functions
  const exportPitchAsPDF = async (pitch) => {
    try {
      showInfo('Generating PDF...');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      let yPosition = margin;

      // Add header
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(40, 40, 40);
      pdf.text('PitchCraft - Startup Pitch', pageWidth / 2, yPosition, { align: 'center' });
      
      yPosition += 10;
      
      // Add startup name
      pdf.setFontSize(16);
      pdf.setTextColor(102, 126, 234);
      pdf.text(pitch.startupName || 'Untitled Pitch', pageWidth / 2, yPosition, { align: 'center' });
      
      yPosition += 8;
      
      // Add tagline
      pdf.setFontSize(12);
      pdf.setTextColor(128, 128, 128);
      pdf.text(`"${pitch.tagline || 'No tagline yet'}"`, pageWidth / 2, yPosition, { align: 'center' });
      
      yPosition += 15;

      // Add sections
      const sections = [
        { title: 'Elevator Pitch', content: pitch.elevatorPitch || 'No description available' },
        { title: 'Problem Statement', content: pitch.problemStatement || 'Not specified' },
        { title: 'Solution', content: pitch.solution || 'Not specified' },
        { title: 'Target Audience', content: pitch.targetAudience || 'Not specified' },
        { title: 'Unique Value Proposition', content: pitch.uniqueValueProposition || 'Not specified' },
        { title: 'Landing Page Copy', content: pitch.landingPageCopy || 'Not specified' }
      ];

      sections.forEach((section, index) => {
        // Check if we need a new page
        if (yPosition > pageHeight - 40) {
          pdf.addPage();
          yPosition = margin;
        }

        // Section title
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(40, 40, 40);
        pdf.text(`${index + 1}. ${section.title}`, margin, yPosition);
        yPosition += 8;

        // Section content
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(80, 80, 80);
        
        const splitText = pdf.splitTextToSize(section.content, pageWidth - (margin * 2));
        pdf.text(splitText, margin, yPosition);
        yPosition += (splitText.length * 5) + 10;
      });

      // Add footer
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.text(`Generated on ${new Date().toLocaleDateString()} by PitchCraft`, pageWidth / 2, pageHeight - 10, { align: 'center' });

      // Save the PDF
      pdf.save(`${pitch.startupName || 'pitch'}_export.pdf`);
      showInfo('PDF downloaded successfully!');

    } catch (error) {
      console.error('PDF generation error:', error);
      showError('Failed to generate PDF. Please try again.');
    }
  };

  const exportAllPitchesAsPDF = async () => {
    if (pitches.length === 0) {
      showInfo('No pitches to export!');
      return;
    }

    try {
      showInfo('Generating comprehensive PDF...');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      let yPosition = margin;

      // Add main header
      pdf.setFontSize(22);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(40, 40, 40);
      pdf.text('PitchCraft - All Pitches Portfolio', pageWidth / 2, yPosition, { align: 'center' });
      
      yPosition += 10;
      
      // User info
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text(`Generated for: ${user?.displayName || 'User'}`, pageWidth / 2, yPosition, { align: 'center' });
      pdf.text(`Email: ${user?.email || 'N/A'}`, pageWidth / 2, yPosition + 5, { align: 'center' });
      pdf.text(`Total Pitches: ${pitches.length}`, pageWidth / 2, yPosition + 10, { align: 'center' });
      
      yPosition += 25;

      // Stats summary
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(102, 126, 234);
      pdf.text('Portfolio Summary', margin, yPosition);
      yPosition += 10;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(80, 80, 80);
      pdf.text(`• Total Pitches: ${stats.total}`, margin, yPosition);
      pdf.text(`• Recent (This Week): ${stats.recent}`, margin + 60, yPosition);
      pdf.text(`• Favorites: ${stats.favorites}`, margin + 120, yPosition);
      
      yPosition += 15;

      // Individual pitches
      pitches.forEach((pitch, pitchIndex) => {
        // Check if we need a new page
        if (yPosition > pageHeight - 60) {
          pdf.addPage();
          yPosition = margin;
        }

        // Pitch header
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(40, 40, 40);
        pdf.text(`Pitch ${pitchIndex + 1}: ${pitch.startupName || 'Untitled Pitch'}`, margin, yPosition);
        
        yPosition += 8;

        // Pitch metadata
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Industry: ${pitch.industry || 'General'} | Created: ${formatDate(pitch.createdAt)} ${pitch.isFavorite ? '| ⭐ Favorite' : ''}`, margin, yPosition);
        
        yPosition += 8;

        // Tagline
        pdf.setFontSize(10);
        pdf.setTextColor(102, 126, 234);
        pdf.text(`"${pitch.tagline || 'No tagline yet'}"`, margin, yPosition);
        
        yPosition += 8;

        // Elevator pitch
        pdf.setFontSize(9);
        pdf.setTextColor(80, 80, 80);
        const elevatorText = pdf.splitTextToSize(pitch.elevatorPitch || 'No description available', pageWidth - (margin * 2));
        pdf.text(elevatorText, margin, yPosition);
        yPosition += (elevatorText.length * 4) + 10;

        // Add separator
        pdf.setDrawColor(200, 200, 200);
        pdf.line(margin, yPosition, pageWidth - margin, yPosition);
        yPosition += 15;
      });

      // Add final footer
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.text(`Generated on ${new Date().toLocaleDateString()} - PitchCraft AI Startup Partner`, pageWidth / 2, pageHeight - 10, { align: 'center' });

      // Save the PDF
      pdf.save(`PitchCraft_Portfolio_${user?.displayName || 'User'}.pdf`);
      showInfo('Portfolio PDF downloaded successfully!');

    } catch (error) {
      console.error('Portfolio PDF generation error:', error);
      showError('Failed to generate portfolio PDF. Please try again.');
    }
  };

  const exportDashboardAsPDF = async () => {
    try {
      showInfo('Generating dashboard snapshot...');
      
      // Capture the dashboard content
      const element = document.getElementById('dashboard-content');
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Calculate dimensions to fit the image
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pageWidth / imgWidth, pageHeight / imgHeight) * 0.95;
      const imgX = (pageWidth - imgWidth * ratio) / 2;
      const imgY = 10;

      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`PitchCraft_Dashboard_${new Date().toISOString().split('T')[0]}.pdf`);
      showInfo('Dashboard snapshot downloaded!');

    } catch (error) {
      console.error('Dashboard PDF error:', error);
      showError('Failed to generate dashboard PDF. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your pitches...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page" id="dashboard-content">
      <div className="dashboard-header">
        <div className="welcome-section">
          <h1>Welcome back, {user?.displayName || 'Founder'}! 👋</h1>
          <p className="urdu-welcome">
            آپ کے اسٹارٹ اپ کے خیالات کا مرکز
          </p>
        </div>
        
        <div className="header-actions">
          <div className="export-options">
            {pitches.length > 0 && (
              <>
                
                <button onClick={exportAllPitchesAsPDF} className="export-btn">
                  📚 Export All Pitches
                </button>
              </>
            )}
          </div>
          <button onClick={handleRefresh} className="refresh-btn">
            🔄 Refresh
          </button>
          <Link to="/create-pitch" className="create-pitch-btn">
            + Create New Pitch
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon total">📊</div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Pitches</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon recent">🆕</div>
          <div className="stat-info">
            <h3>{stats.recent}</h3>
            <p>This Week</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon favorites">⭐</div>
          <div className="stat-info">
            <h3>{stats.favorites}</h3>
            <p>Favorites</p>
          </div>
        </div>
      </div>

      {/* Pitches List */}
      <div className="pitches-section">
        <div className="section-header">
         <h2 style={{ color: '#000000' }}>Your Recent Pitches</h2>
          {pitches.length > 0 && (
            <span className="view-all">{pitches.length} total</span>
          )}
        </div>

        {pitches.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💡</div>
            <h3>No Pitches Yet</h3>
            <p>Create your first AI-powered startup pitch and bring your idea to life!</p>
            <p className="urdu-empty">
              <strong>Roman Urdu:</strong> "Apna pehla pitch banayein aur apne idea ko zindagi dein"
            </p>
            <Link to="/create-pitch" className="cta-button">
              Create Your First Pitch
            </Link>
          </div>
        ) : (
          <div className="pitches-grid">
            {pitches.slice(0, 6).map((pitch) => (
              <div key={pitch.id} className="pitch-card">
                <div className="pitch-header">
                  <h3 style={{ color: '#000000' }}>{pitch.startupName || 'Untitled Pitch'}</h3>
                  {pitch.isFavorite && <span className="favorite-badge">⭐</span>}
                </div>
                
                <div className="pitch-tagline">
                  "{pitch.tagline || 'No tagline yet'}"
                </div>
                
                <div className="pitch-description">
                  {pitch.elevatorPitch || 'No description available'}
                </div>
                
                <div className="pitch-meta">
                  <span className="industry">{pitch.industry || 'General'}</span>
                  <span className="date">
                    {formatDate(pitch.createdAt)}
                  </span>
                </div>
                
                <div className="pitch-actions">
                  <Link to={`/pitch/${pitch.id}`} className="view-btn">
                    View Details
                  </Link>
                  <button 
                    className="export-btn" 
                    onClick={() => exportPitchAsPDF(pitch)}
                  >
                    📄 Export PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <Link to="/create-pitch" className="action-card">
            <div className="action-icon">🚀</div>
            <h4>New Pitch</h4>
            <p>Create a new startup pitch</p>
          </Link>
          
          <div className="action-card" onClick={() => showInfo('Template feature coming soon!')}>
            <div className="action-icon">📚</div>
            <h4>Templates</h4>
            <p>Use pre-made templates</p>
          </div>
          
          <div className="action-card" onClick={() => showInfo('Brand kit feature coming soon!')}>
            <div className="action-icon">🎨</div>
            <h4>Brand Kit</h4>
            <p>Customize colors & fonts</p>
          </div>
          
          <div className="action-card" onClick={exportDashboardAsPDF}>
            <div className="action-icon">📄</div>
            <h4>Export PDF</h4>
            <p>Download dashboard as PDF</p>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="help-section">
        <h3>Export Features</h3>
        <div className="help-content">
          <div className="help-tip">
            <strong>📄 Single Pitch:</strong> Click "Export PDF" on any pitch card for detailed export.
          </div>
          <div className="help-tip">
            <strong>📚 All Pitches:</strong> Use "Export All Pitches" for a complete portfolio.
          </div>
          <div className="help-tip">
            <strong>📊 Dashboard:</strong> "Export Dashboard" creates a visual snapshot.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;