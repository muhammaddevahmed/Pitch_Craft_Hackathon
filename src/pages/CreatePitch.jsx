import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { generatePitchContent } from '../services/aiService';
import { savePitch } from '../services/pitchService';
import { setCurrentPitch, setLoading } from '../store/slices/pitchSlice';
import { showSuccess, showError } from '../utils/notificationUtils';
import './CreatePitch.css';

const CreatePitch = () => {
  const [formData, setFormData] = useState({
    idea: '',
    industry: '',
    tone: 'professional'
  });
  
  const [validation, setValidation] = useState({
    isViable: null,
    feedback: '',
    suggestions: []
  });

  const { user } = useSelector((state) => state.auth);
  const { isLoading } = useSelector((state) => state.pitch);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const industries = [
    'Technology',
    'Healthcare',
    'Education',
    'Finance',
    'E-commerce',
    'Real Estate',
    'Food & Beverage',
    'Entertainment',
    'Transportation',
    'Other'
  ];

  const tones = [
    { value: 'professional', label: 'Professional 🏢' },
    { value: 'creative', label: 'Creative 🎨' },
    { value: 'bold', label: 'Bold 💪' },
    { value: 'friendly', label: 'Friendly 🤝' },
    { value: 'innovative', label: 'Innovative 🚀' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.idea.trim()) {
      showError('Please describe your startup idea');
      return;
    }

    if (formData.idea.length < 10) {
      showError('Please provide a more detailed idea (at least 10 characters)');
      return;
    }

    if (!formData.industry) {
      showError('Please select an industry');
      return;
    }

    dispatch(setLoading(true));
    
    try {
      console.log('Starting pitch generation with Groq AI...');

      // Generate pitch content using Groq AI
      const pitchContent = await generatePitchContent(
        formData.idea,
        formData.industry,
        formData.tone
      );

      // Create complete pitch object with serializable date
      const completePitch = {
        ...pitchContent,
        userId: user.uid,
        userEmail: user.email,
        originalIdea: formData.idea,
        industry: formData.industry,
        tone: formData.tone,
        isFavorite: false,
        generatedWith: 'groq',
        createdAt: new Date().toISOString(), // Use ISO string instead of Date object
        updatedAt: new Date().toISOString()
      };

      // Save to Firebase
      const pitchId = await savePitch(completePitch);
      
      // Update Redux store with serializable data
      dispatch(setCurrentPitch({
        id: pitchId,
        ...completePitch
      }));
      
      showSuccess('🎉 Pitch generated successfully with Groq AI!');
      navigate(`/pitch/${pitchId}`);
      
    } catch (error) {
      console.error('Pitch generation error:', error);
      // Error is already handled in the service with showError()
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleExampleClick = (example) => {
    setFormData(prev => ({ ...prev, idea: example }));
    showSuccess('Example loaded! Feel free to modify it.');
  };

  const exampleIdeas = [
    "An app that helps students find the best scholarships and financial aid opportunities based on their profile and academic background",
    "A platform connecting local farmers directly with consumers for fresh produce delivery while reducing food waste and middlemen costs",
    "AI tool that summarizes long documents, research papers, and reports instantly while maintaining key insights and context",
    "Sustainable fashion marketplace for eco-conscious shoppers featuring verified ethical brands and carbon-neutral shipping options",
    "Mental health app with AI-powered therapy sessions, mood tracking, and personalized wellness recommendations for better mental wellbeing",
    "Smart home energy management system that optimizes electricity usage and reduces bills through AI-powered scheduling and monitoring",
    "Virtual event platform that creates engaging hybrid experiences with interactive features, networking tools, and analytics",
    "Language learning app that uses AI to provide personalized lessons, real-time pronunciation feedback, and cultural context"
  ];

  return (
    <div className="create-pitch-page">
      <div className="create-pitch-container">
        <div className="form-section">
          <div className="form-header">
            <h1>Create Your Startup Pitch</h1>
            <p className="urdu-subtitle">
              اپنے اسٹارٹ اپ آئیڈیا کو پرکشش پچ میں تبدیل کریں
            </p>
            <p className="instruction">
              Describe your idea in simple terms - Groq AI will generate a professional pitch instantly!
            </p>
          </div>

          <form onSubmit={handleSubmit} className="pitch-form">
            <div className="form-group">
              <label htmlFor="idea">
                Your Startup Idea *
                <span className="urdu-help"> (Apna idea yahan likhein)</span>
              </label>
              <textarea
                id="idea"
                name="idea"
                value={formData.idea}
                onChange={handleChange}
                required
                placeholder="Example: I want to build an app that connects students with industry mentors for career guidance, skill development, and professional networking opportunities..."
                rows="5"
                maxLength="500"
              />
              <div className="char-count">
                {formData.idea.length}/500 characters
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="industry">Industry *</label>
                <select
                  id="industry"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select an industry</option>
                  {industries.map(industry => (
                    <option key={industry} value={industry}>
                      {industry}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="tone">Tone & Style</label>
                <select
                  id="tone"
                  name="tone"
                  value={formData.tone}
                  onChange={handleChange}
                >
                  {tones.map(tone => (
                    <option key={tone.value} value={tone.value}>
                      {tone.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button 
              type="submit" 
              className="generate-btn"
              disabled={isLoading || !formData.idea.trim() || !formData.industry}
            >
              {isLoading ? (
                <>
                  <div className="spinner"></div>
                  Generating with Groq AI...
                </>
              ) : (
                '🚀 Generate Pitch with Groq AI'
              )}
            </button>
          </form>

          {validation.isViable !== null && (
            <div className={`validation-result ${validation.isViable ? 'viable' : 'not-viable'}`}>
              <h4>AI Feedback:</h4>
              <p>{validation.feedback}</p>
              {validation.suggestions.length > 0 && (
                <div className="suggestions">
                  <strong>Suggestions:</strong>
                  <ul>
                    {validation.suggestions.map((suggestion, index) => (
                      <li key={index}>{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* API Status Indicator */}
          <div className="api-status">
            <div className="status-indicator">
              <span className="status-dot groq"></span>
              <span>Groq Cloud Connected</span>
            </div>
            <p className="status-note">
              Using Llama 3.3 70B for ultra-fast AI pitch generation
            </p>
            <div className="free-badge">
              🎉 Free Tier Available
            </div>
          </div>
        </div>

        <div className="examples-section">
          <div className="section-header">
            <h3>Need Inspiration? 💡</h3>
            <span className="examples-count">{exampleIdeas.length} examples</span>
          </div>
          
          <div className="examples-list">
            {exampleIdeas.map((example, index) => (
              <div 
                key={index}
                className="example-card"
                onClick={() => handleExampleClick(example)}
              >
                <div className="example-content">
                  <p>{example}</p>
                  <span className="use-this">Use This Idea →</span>
                </div>
                <div className="example-industry">
                  {getExampleIndustry(example)}
                </div>
              </div>
            ))}
          </div>

          <div className="ai-tips">
            <h4>🎯 AI Tips for Better Results:</h4>
            <div className="tips-grid">
              <div className="tip-item">
                <div className="tip-icon">🎯</div>
                <div className="tip-content">
                  <strong>Be Specific</strong>
                  <p>Clearly describe the problem you're solving and for whom</p>
                </div>
              </div>
              <div className="tip-item">
                <div className="tip-icon">👥</div>
                <div className="tip-content">
                  <strong>Target Audience</strong>
                  <p>Mention your ideal customers and their pain points</p>
                </div>
              </div>
              <div className="tip-item">
                <div className="tip-icon">⭐</div>
                <div className="tip-content">
                  <strong>Unique Value</strong>
                  <p>Explain what makes your solution different from competitors</p>
                </div>
              </div>
              <div className="tip-item">
                <div className="tip-icon">🚀</div>
                <div className="tip-content">
                  <strong>Clear Outcome</strong>
                  <p>Describe the benefits and results users will achieve</p>
                </div>
              </div>
            </div>
            
            <div className="urdu-tip-section">
              <p className="urdu-tip">
                <strong>Roman Urdu Tip:</strong> "Apne idea ko clear aur detailed likhein - Groq AI behtar pitch bana sakega"
              </p>
            </div>
          </div>

          <div className="groq-info">
            <h4>⚡ Powered by Groq Cloud</h4>
            <div className="groq-details">
              <div className="feature">
                <span className="feature-icon">🚀</span>
                <div>
                  <strong>Latest Models</strong>
                  <p>Llama 3.3 70B - Current best model</p>
                </div>
              </div>
              <div className="feature">
                <span className="feature-icon">⚡</span>
                <div>
                  <strong>Ultra-Fast</strong>
                  <p>300+ tokens/second generation</p>
                </div>
              </div>
              <div className="feature">
                <span className="feature-icon">💸</span>
                <div>
                  <strong>Free Tier</strong>
                  <p>5,000 requests/month free</p>
                </div>
              </div>
              <div className="feature">
                <span className="feature-icon">🔒</span>
                <div>
                  <strong>No Mock Data</strong>
                  <p>100% real AI generation</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function to determine industry from example
const getExampleIndustry = (example) => {
  if (example.includes('student') || example.includes('education') || example.includes('learning')) {
    return 'Education';
  } else if (example.includes('farm') || example.includes('food') || example.includes('produce')) {
    return 'Food & Beverage';
  } else if (example.includes('AI') || example.includes('document') || example.includes('tool')) {
    return 'Technology';
  } else if (example.includes('fashion') || example.includes('shopping') || example.includes('marketplace')) {
    return 'E-commerce';
  } else if (example.includes('mental') || example.includes('health') || example.includes('therapy')) {
    return 'Healthcare';
  } else if (example.includes('energy') || example.includes('home') || example.includes('electricity')) {
    return 'Technology';
  } else if (example.includes('event') || example.includes('virtual') || example.includes('networking')) {
    return 'Entertainment';
  } else if (example.includes('language') || example.includes('learning')) {
    return 'Education';
  }
  return 'Technology';
};

export default CreatePitch;