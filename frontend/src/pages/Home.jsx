import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Home.css';
import { FaSearch, FaCheckCircle, FaUsers, FaGlobeAmericas } from 'react-icons/fa';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <h1>Find Your Dream Job</h1>
          <p>Discover thousands of job listings from top companies</p>
          <div className="hero-buttons">
            <button onClick={() => navigate('/jobs')} className="btn-primary">
              <FaSearch /> Search Jobs
            </button>
            <button onClick={() => navigate('/register')} className="btn-secondary">
              Get Started
            </button>
          </div>
        </div>
      </section>

      <section className="features">
        <h2>Why Choose JobHub?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <FaCheckCircle className="feature-icon" />
            <h3>Easy to Use</h3>
            <p>Simple and intuitive interface for job searching</p>
          </div>
          <div className="feature-card">
            <FaUsers className="feature-icon" />
            <h3>Top Companies</h3>
            <p>Job opportunities from leading companies worldwide</p>
          </div>
          <div className="feature-card">
            <FaGlobeAmericas className="feature-icon" />
            <h3>Global Opportunities</h3>
            <p>Find jobs in your preferred location</p>
          </div>
        </div>
      </section>

      <section className="cta">
        <h2>Ready to Find Your Next Job?</h2>
        <button onClick={() => navigate('/jobs')} className="btn-large">
          Explore Jobs
        </button>
      </section>
    </div>
  );
}
