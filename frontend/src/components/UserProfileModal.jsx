import React, { useState, useEffect } from 'react';
import { authAPI } from '../api';
import '../styles/UserProfileModal.css';
import { FaTimes, FaMapMarkerAlt, FaBriefcase, FaPhone, FaEnvelope, FaFile } from 'react-icons/fa';

export default function UserProfileModal({ userId, onClose, applicationData = null }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserProfile();
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getUserProfile(userId);
      setUser(response.data);
    } catch (err) {
      setError('Failed to load user profile');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadResume = () => {
    if (user?.resumeUrl) {
      const link = document.createElement('a');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      link.href = `${API_URL.replace('/api', '')}${user.resumeUrl}`;
      link.download = `${user.name}_Resume`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (loading) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="loading">Loading profile...</div>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <button className="modal-close" onClick={onClose}>
            <FaTimes />
          </button>
          <div className="error-message">{error || 'User not found'}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content user-profile-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <FaTimes />
        </button>

        <div className="profile-header">
          <h1>{user.name}</h1>
          <p className="user-type">{user.userType === 'jobSeeker' ? 'Job Seeker' : 'Employer'}</p>
        </div>

        <div className="profile-section">
          <h3>Contact Information</h3>
          <div className="contact-info">
            <div className="info-item">
              <FaEnvelope className="icon" />
              <div>
                <span className="label">Email</span>
                <p>{user.email}</p>
              </div>
            </div>
            {user.phone && (
              <div className="info-item">
                <FaPhone className="icon" />
                <div>
                  <span className="label">Phone</span>
                  <p>{user.phone}</p>
                </div>
              </div>
            )}
            {user.location && (
              <div className="info-item">
                <FaMapMarkerAlt className="icon" />
                <div>
                  <span className="label">Location</span>
                  <p>{user.location}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {user.userType === 'jobSeeker' && (
          <>
            {user.skills && user.skills.length > 0 && (
              <div className="profile-section">
                <h3>Skills</h3>
                <div className="skills-container">
                  {user.skills.map((skill, index) => (
                    <span key={index} className="skill-badge">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {user.experience && (
              <div className="profile-section">
                <h3>Experience</h3>
                <p className="experience-text">{user.experience}</p>
              </div>
            )}

            {/* Resume Section */}
            {(user.resumeUrl || applicationData?.resume) && (
              <div className="profile-section resume-section">
                <h3>Resume</h3>
                <div className="resume-content">
                  {user.resumeUrl && (
                    <button 
                      className="download-resume-btn"
                      onClick={handleDownloadResume}
                      title="Download resume file"
                    >
                      <FaFile /> Download Resume
                    </button>
                  )}
                  {applicationData?.resume && (
                    <div className="resume-text">
                      <h4>Resume/CV Submitted:</h4>
                      <p>{applicationData.resume}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Cover Letter Section */}
            {applicationData?.coverLetter && (
              <div className="profile-section">
                <h3>Cover Letter</h3>
                <p className="cover-letter-text">{applicationData.coverLetter}</p>
              </div>
            )}
          </>
        )}

        {user.userType === 'employer' && (
          <>
            {user.companyCName && (
              <div className="profile-section">
                <h3>Company Information</h3>
                <div className="company-info">
                  {user.companyCName && (
                    <div className="info-item">
                      <FaBriefcase className="icon" />
                      <div>
                        <span className="label">Company Name</span>
                        <p>{user.companyCName}</p>
                      </div>
                    </div>
                  )}
                  {user.website && (
                    <div className="info-item">
                      <span className="label">Website</span>
                      <p>
                        <a href={user.website} target="_blank" rel="noopener noreferrer">
                          {user.website}
                        </a>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {user.companyDescription && (
              <div className="profile-section">
                <h3>Company Description</h3>
                <p className="description-text">{user.companyDescription}</p>
              </div>
            )}
          </>
        )}

        {user.averageRating > 0 && (
          <div className="profile-section">
            <h3>Rating</h3>
            <div className="rating">
              <span className="rating-stars">
                {'⭐'.repeat(Math.round(user.averageRating))}
              </span>
              <span className="rating-value">
                {user.averageRating.toFixed(1)}/5 ({user.totalRatings} reviews)
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
