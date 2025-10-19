import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getPitchById, updatePitch, toggleFavorite, savePitch } from '../services/pitchService';
import { generatePitchContent } from '../services/aiService';
import { setCurrentPitch, setLoading, setError } from '../store/slices/pitchSlice';
import { saveAs } from 'file-saver';
import './GeneratedPitch.css';

// Date formatting utility function
const formatDate = (dateValue) => {
  if (!dateValue) return 'Unknown date';
  
  try {
    // If it's a Firestore Timestamp
    if (dateValue.toDate && typeof dateValue.toDate === 'function') {
      return dateValue.toDate().toLocaleDateString();
    }
    // If it's a JavaScript Date object
    else if (dateValue instanceof Date) {
      return dateValue.toLocaleDateString();
    }
    // If it's a string or number
    else {
      return new Date(dateValue).toLocaleDateString();
    }
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
};

const GeneratedPitch = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { currentPitch, isLoading } = useSelector((state) => state.pitch);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editedPitch, setEditedPitch] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchPitch();
  }, [id]);

  const fetchPitch = async () => {
    try {
      dispatch(setLoading(true));
      const pitch = await getPitchById(id);
      dispatch(setCurrentPitch(pitch));
      setEditedPitch(pitch);
    } catch (error) {
      dispatch(setError('Failed to load pitch'));
      navigate('/dashboard');
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleEditChange = (field, value) => {
    setEditedPitch(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      dispatch(setLoading(true));
      await updatePitch(id, editedPitch);
      dispatch(setCurrentPitch(editedPitch));
      setIsEditing(false);
    } catch (error) {
      dispatch(setError('Failed to update pitch'));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleRegenerate = async (field = null) => {
    try {
      dispatch(setLoading(true));
      
      if (field) {
        // Regenerate specific field
        const newContent = await generatePitchContent(
          currentPitch.originalIdea,
          currentPitch.industry,
          currentPitch.tone
        );
        
        const updatedPitch = {
          ...currentPitch,
          [field]: newContent[field]
        };
        
        await updatePitch(id, updatedPitch);
        dispatch(setCurrentPitch(updatedPitch));
        setEditedPitch(updatedPitch);
      } else {
        // Regenerate entire pitch
        const newPitchContent = await generatePitchContent(
          currentPitch.originalIdea,
          currentPitch.industry,
          currentPitch.tone
        );
        
        const completePitch = {
          ...newPitchContent,
          userId: user.uid,
          userEmail: user.email,
          originalIdea: currentPitch.originalIdea,
          industry: currentPitch.industry,
          tone: currentPitch.tone,
          isFavorite: currentPitch.isFavorite,
          previousVersion: currentPitch.id,
          createdAt: new Date()
        };
        
        // Save as new pitch
        const newPitchId = await savePitch(completePitch);
        navigate(`/pitch/${newPitchId}`);
      }
    } catch (error) {
      dispatch(setError('Failed to regenerate content'));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleToggleFavorite = async () => {
    try {
      const newFavoriteStatus = !currentPitch.isFavorite;
      await toggleFavorite(id, newFavoriteStatus);
      
      const updatedPitch = {
        ...currentPitch,
        isFavorite: newFavoriteStatus
      };
      
      dispatch(setCurrentPitch(updatedPitch));
      setEditedPitch(updatedPitch);
    } catch (error) {
      dispatch(setError('Failed to update favorite status'));
    }
  };

  const generatePDF = () => {
    const content = `
PitchCraft - Startup Pitch Document
====================================

Startup Name: ${currentPitch.startupName}
Tagline: "${currentPitch.tagline}"

Elevator Pitch:
${currentPitch.elevatorPitch}

Problem Statement:
${currentPitch.problemStatement}

Solution:
${currentPitch.solution}

Target Audience:
${currentPitch.targetAudience}

Unique Value Proposition:
${currentPitch.uniqueValueProposition}

Landing Page Copy:
${currentPitch.landingPageCopy}

Generated on: ${new Date().toLocaleDateString()}
    `;
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `${currentPitch.startupName}_Pitch.txt`);
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your pitch...</p>
      </div>
    );
  }

  if (!currentPitch) {
    return (
      <div className="error-container">
        <h2>Pitch not found</h2>
        <p>The requested pitch could not be loaded.</p>
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          Back to Dashboard
        </button>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'pitch', label: 'Pitch Details', icon: '🎯' },
    { id: 'audience', label: 'Target Audience', icon: '👥' },
    { id: 'branding', label: 'Branding', icon: '🎨' }
  ];

  return (
    <div className="generated-pitch-page">
      <div className="pitch-header">
        <div className="header-content">
          <button onClick={() => navigate('/dashboard')} className="back-button">
            ← Back to Dashboard
          </button>
          
          <div className="title-section">
            {isEditing ? (
              <input
                type="text"
                value={editedPitch.startupName}
                onChange={(e) => handleEditChange('startupName', e.target.value)}
                className="edit-input title-input"
              />
            ) : (
              <h1>{currentPitch.startupName}</h1>
            )}
            
            {isEditing ? (
              <input
                type="text"
                value={editedPitch.tagline}
                onChange={(e) => handleEditChange('tagline', e.target.value)}
                className="edit-input tagline-input"
                placeholder="Enter tagline..."
              />
            ) : (
              <p className="tagline">"{currentPitch.tagline}"</p>
            )}
            
            <div className="pitch-meta">
              <span className="industry">{currentPitch.industry}</span>
              <span className="date">
                Created: {formatDate(currentPitch.createdAt)}
              </span>
              <span className={`favorite ${currentPitch.isFavorite ? 'active' : ''}`}
                    onClick={handleToggleFavorite}>
                {currentPitch.isFavorite ? '⭐' : '☆'} Favorite
              </span>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className={`edit-btn ${isEditing ? 'save' : ''}`}
          >
            {isEditing ? '💾 Save Changes' : '✏️ Edit Pitch'}
          </button>
          
          {isEditing && (
            <button 
              onClick={() => {
                setEditedPitch(currentPitch);
                setIsEditing(false);
              }}
              className="cancel-btn"
            >
              ❌ Cancel
            </button>
          )}
          
          <button 
            onClick={() => handleRegenerate()}
            disabled={isLoading}
            className="regenerate-btn"
          >
            🔄 Regenerate All
          </button>
          
          <button 
            onClick={generatePDF}
            className="export-btn"
          >
            📄 Export PDF
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="tabs-container">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="overview-grid">
              <div className="overview-card main-pitch">
                <div className="card-header">
                  <h3>Elevator Pitch</h3>
                  <button 
                    onClick={() => handleRegenerate('elevatorPitch')}
                    className="regenerate-field-btn"
                    disabled={isLoading}
                  >
                    🔄
                  </button>
                </div>
                {isEditing ? (
                  <textarea
                    value={editedPitch.elevatorPitch}
                    onChange={(e) => handleEditChange('elevatorPitch', e.target.value)}
                    className="edit-textarea"
                    rows="4"
                  />
                ) : (
                  <p>{currentPitch.elevatorPitch}</p>
                )}
              </div>

              <div className="overview-card problem-solution">
                <div className="card-header">
                  <h3>Problem & Solution</h3>
                </div>
                <div className="problem-section">
                  <h4>Problem Statement</h4>
                  {isEditing ? (
                    <textarea
                      value={editedPitch.problemStatement}
                      onChange={(e) => handleEditChange('problemStatement', e.target.value)}
                      className="edit-textarea"
                      rows="3"
                    />
                  ) : (
                    <p>{currentPitch.problemStatement}</p>
                  )}
                </div>
                <div className="solution-section">
                  <h4>Our Solution</h4>
                  {isEditing ? (
                    <textarea
                      value={editedPitch.solution}
                      onChange={(e) => handleEditChange('solution', e.target.value)}
                      className="edit-textarea"
                      rows="3"
                    />
                  ) : (
                    <p>{currentPitch.solution}</p>
                  )}
                </div>
              </div>

              <div className="overview-card value-prop">
                <div className="card-header">
                  <h3>Unique Value Proposition</h3>
                  <button 
                    onClick={() => handleRegenerate('uniqueValueProposition')}
                    className="regenerate-field-btn"
                    disabled={isLoading}
                  >
                    🔄
                  </button>
                </div>
                {isEditing ? (
                  <textarea
                    value={editedPitch.uniqueValueProposition}
                    onChange={(e) => handleEditChange('uniqueValueProposition', e.target.value)}
                    className="edit-textarea"
                    rows="3"
                  />
                ) : (
                  <p>{currentPitch.uniqueValueProposition}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pitch' && (
          <div className="pitch-details-tab">
            <div className="detail-cards">
              <div className="detail-card">
                <h3>Original Idea</h3>
                <p className="original-idea">{currentPitch.originalIdea}</p>
              </div>
              
              <div className="detail-card">
                <div className="card-header">
                  <h3>Landing Page Copy</h3>
                  <button 
                    onClick={() => handleRegenerate('landingPageCopy')}
                    className="regenerate-field-btn"
                    disabled={isLoading}
                  >
                    🔄
                  </button>
                </div>
                {isEditing ? (
                  <textarea
                    value={editedPitch.landingPageCopy}
                    onChange={(e) => handleEditChange('landingPageCopy', e.target.value)}
                    className="edit-textarea"
                    rows="6"
                  />
                ) : (
                  <p>{currentPitch.landingPageCopy}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'audience' && (
          <div className="audience-tab">
            <div className="audience-card">
              <div className="card-header">
                <h3>Target Audience</h3>
                <button 
                  onClick={() => handleRegenerate('targetAudience')}
                  className="regenerate-field-btn"
                  disabled={isLoading}
                >
                  🔄
                </button>
              </div>
              {isEditing ? (
                <textarea
                  value={editedPitch.targetAudience}
                  onChange={(e) => handleEditChange('targetAudience', e.target.value)}
                  className="edit-textarea"
                  rows="5"
                />
              ) : (
                <p>{currentPitch.targetAudience}</p>
              )}
            </div>
            
            <div className="audience-insights">
              <h4>Audience Insights</h4>
              <div className="insight-grid">
                <div className="insight-item">
                  <span className="insight-icon">🎯</span>
                  <span>Primary demographic details</span>
                </div>
                <div className="insight-item">
                  <span className="insight-icon">💡</span>
                  <span>Key pain points addressed</span>
                </div>
                <div className="insight-item">
                  <span className="insight-icon">🚀</span>
                  <span>Growth potential</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'branding' && (
          <div className="branding-tab">
            <div className="branding-grid">
              <div className="branding-card colors">
                <h3>Color Palette</h3>
                <div className="color-palette">
                  {currentPitch.colorPalette?.map((color, index) => (
                    <div key={index} className="color-item">
                      <div 
                        className="color-swatch"
                        style={{ 
                          backgroundColor: color.includes('#') ? color : '#667eea',
                          background: color.includes('gradient') ? color : undefined
                        }}
                      ></div>
                      <span className="color-name">{color}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="branding-card logo">
                <div className="card-header">
                  <h3>Logo Concept</h3>
                  <button 
                    onClick={() => handleRegenerate('logoConcept')}
                    className="regenerate-field-btn"
                    disabled={isLoading}
                  >
                    🔄
                  </button>
                </div>
                {isEditing ? (
                  <textarea
                    value={editedPitch.logoConcept}
                    onChange={(e) => handleEditChange('logoConcept', e.target.value)}
                    className="edit-textarea"
                    rows="4"
                  />
                ) : (
                  <p>{currentPitch.logoConcept}</p>
                )}
              </div>
              
              <div className="branding-card tone">
                <h3>Brand Tone</h3>
                <div className="tone-badge">{currentPitch.tone}</div>
                <p>This tone reflects the {currentPitch.tone} style chosen for your pitch.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {isEditing && (
        <div className="edit-actions">
          <button onClick={handleSave} className="save-all-btn">
            💾 Save All Changes
          </button>
          <button 
            onClick={() => {
              setEditedPitch(currentPitch);
              setIsEditing(false);
            }}
            className="cancel-all-btn"
          >
            ❌ Discard Changes
          </button>
        </div>
      )}
    </div>
  );
};

export default GeneratedPitch;