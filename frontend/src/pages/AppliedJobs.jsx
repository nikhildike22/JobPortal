import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBuilding, FaGlobe } from 'react-icons/fa';
import { applicationAPI } from '../api';
import '../styles/Dashboard.css';

export default function AppliedJobs() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const fetchApplications = async () => {
    try {
      const response = await applicationAPI.getUserApplications(token);
      setApplications(response.data);
      setLoading(false);
    } catch (error) {
      console.log('Failed to fetch applications');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
    } else {
      fetchApplications();
    }
  }, [token, navigate]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return '#4CAF50';
      case 'rejected': return '#f44336';
      case 'reviewing': return '#2196F3';
      default: return '#FF9800';
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="applications-container">
      <h2>My Applications</h2>
      
      {applications.length === 0 ? (
        <div className="no-applications">
          <p>You haven't applied for any jobs yet.</p>
          <a href="/jobs">Browse Jobs</a>
        </div>
      ) : (
        <div className="applications-list">
          {applications.map(app => (
            <div key={app._id} className="application-card">
              <div className="app-header">
                <h3>{app.job?.title}</h3>
                <span
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(app.status) }}
                >
                  {app.status}
                </span>
              </div>
              <div className="company-section">
                <FaBuilding className="company-icon" />
                <div className="company-info-wrapper">
                  <p className="company">{app.job?.company?.companyCName}</p>
                  {app.job?.company?.website && (
                    <a href={app.job.company.website} target="_blank" rel="noopener noreferrer" className="company-website">
                      <FaGlobe className="website-icon" />
                      {app.job.company.website}
                    </a>
                  )}
                </div>
              </div>
              <p className="location">{app.job?.location}</p>
              <p className="applied-date">
                Applied on {new Date(app.appliedDate).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
