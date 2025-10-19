import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import './Home.css';

const Home = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1>
              PitchCraft - 
              <span className="urdu-subtitle"> آپ کا AI اسٹارٹ اپ پارٹنر</span>
            </h1>
            <p className="hero-description">
              Transform your startup idea into a compelling pitch in minutes. 
              AI-powered name generation, taglines, and complete pitch decks.
            </p>
            <p className="hero-urdu">
              <strong>Roman Urdu:</strong> "AI ke zariye apne ideas ko professional pitch mein badlein"
            </p>
            
            <div className="hero-buttons">
              {user ? (
                <Link to="/create-pitch" className="cta-button primary">
                  Create New Pitch
                </Link>
              ) : (
                <Link to="/register" className="cta-button primary">
                  Get Started Free
                </Link>
              )}
              <Link to="/dashboard" className="cta-button secondary">
                View Examples
              </Link>
            </div>
          </div>
          
          <div className="hero-visual">
            <div className="feature-card">
              <h3>Input Your Idea</h3>
              <p>"I want to build an app that connects students with mentors."</p>
            </div>
            
            <div className="arrow">→</div>
            
            <div className="feature-card result">
              <h3>AI Generated Output</h3>
              <div className="output-example">
                <p><strong>Name:</strong> MentorMate</p>
                <p><strong>Tagline:</strong> "Guidance Meets Growth"</p>
                <p><strong>Pitch:</strong> Platform connecting learners with industry experts</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2>What PitchCraft Creates For You</h2>
          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-icon">💡</div>
              <h3>Creative Names</h3>
              <p>Unique and memorable startup names</p>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">🎯</div>
              <h3>Catchy Taglines</h3>
              <p>Professional taglines that capture attention</p>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">🚀</div>
              <h3>Elevator Pitches</h3>
              <p>2-3 line compelling pitch summaries</p>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">👥</div>
              <h3>Audience Analysis</h3>
              <p>Define your target customers</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="container">
          <h2>How It Works - Step by Step</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Describe Your Idea</h3>
              <p>Simply explain your startup concept in plain English or Roman Urdu</p>
            </div>
            
            <div className="step">
              <div className="step-number">2</div>
              <h3>AI Magic</h3>
              <p>Our AI analyzes and generates complete pitch components</p>
            </div>
            
            <div className="step">
              <div className="step-number">3</div>
              <h3>Refine & Export</h3>
              <p>Edit, save, and export your professional pitch</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;