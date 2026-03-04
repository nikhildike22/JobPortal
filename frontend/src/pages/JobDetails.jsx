import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { applicationAPI } from '../api';
import '../styles/JobDetails.css';
import { FaMapMarkerAlt, FaBriefcase, FaGraduationCap, FaMoneyBillWave, FaBuilding, FaGlobe } from 'react-icons/fa';

export default function JobDetails() {
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);
  const [applicationForm, setApplicationForm] = useState({
    resume: '',
    coverLetter: '',
    phoneNumber: '',
    email: ''
  });
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userType = localStorage.getItem('userType');

  const fetchJob = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const config = {};
      
      if (token) {
        config.headers = { Authorization: `Bearer ${token}` };
      }
      
      const response = await axios.get(`${API_URL}/jobs/${id}`, config);
      setJob(response.data);
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Failed to load job details');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
  }, [id]);

  const handleApplicationChange = (e) => {
    const { name, value } = e.target;
    setApplicationForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      navigate('/login');
      return;
    }

    if (job.isApplied) {
      alert('You have already applied for this job');
      return;
    }

    setApplying(true);
    try {
      await applicationAPI.applyJob(id, applicationForm, token);
      alert('Application submitted successfully!');
      setApplicationForm({ resume: '', coverLetter: '', phoneNumber: '', email: '' });
      // Refresh job to show applied status
      fetchJob();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!job) return <div className="error">Job not found</div>;

  return (
    <div className="job-details">
      <div className="job-header">
        <div className="company-info">
          <h1>{job.title}</h1>
          <div className="company-section-header">
            <FaBuilding className="company-icon-header" />
            <p className="company-name">{job.company?.companyCName}</p>
          </div>
          {job.company?.website && (
            <a href={job.company.website} target="_blank" rel="noopener noreferrer" className="company-website-header">
              <FaGlobe /> Visit Website
            </a>
          )}
          <p className="company-description">{job.company?.companyDescription}</p>
        </div>
      </div>

      <div className="job-content">
        <div className="job-main">
          <div className="job-info-grid">
            <div className="info-item">
              <FaMapMarkerAlt className="icon" />
              <div>
                <span className="label">Location</span>
                <p>{job.location}</p>
              </div>
            </div>
            <div className="info-item">
              <FaBriefcase className="icon" />
              <div>
                <span className="label">Job Type</span>
                <p>{job.jobType}</p>
              </div>
            </div>
            <div className="info-item">
              <FaMoneyBillWave className="icon" />
              <div>
                <span className="label">Salary</span>
                <p>{job.salary}</p>
              </div>
            </div>
            <div className="info-item">
              <FaGraduationCap className="icon" />
              <div>
                <span className="label">Experience Level</span>
                <p>{job.experienceLevel}</p>
              </div>
            </div>
          </div>

          <div className="job-description">
            <h3>Job Description</h3>
            <p>{job.description}</p>
          </div>

          <div className="requirements">
            <h3>Requirements</h3>
            <ul>
              {job.requirements?.map((req, index) => (
                <li key={index}>{req}</li>
              ))}
            </ul>
          </div>
        </div>

        {userType === 'jobSeeker' && (
          <div className="apply-section">
            <h3>Apply Now</h3>
            {job.isApplied ? (
              <div className="application-status">
                <p className="status-applied">✓ You have already applied for this job</p>
                {job.applicationStatus && (
                  <p className="status-detail">Status: <strong>{job.applicationStatus}</strong></p>
                )}
              </div>
            ) : (
              <form onSubmit={handleApplySubmit}>
                <input
                  type="email"
                  name="email"
                  placeholder="Your Email"
                  value={applicationForm.email}
                  onChange={handleApplicationChange}
                  required
                />
                
                <input
                  type="tel"
                  name="phoneNumber"
                  placeholder="Phone Number"
                  value={applicationForm.phoneNumber}
                  onChange={handleApplicationChange}
                  required
                />
                
                <textarea
                  name="resume"
                  placeholder="Your Resume / CV"
                  rows="4"
                  value={applicationForm.resume}
                  onChange={handleApplicationChange}
                  required
                />
                
                <textarea
                  name="coverLetter"
                  placeholder="Cover Letter"
                  rows="5"
                  value={applicationForm.coverLetter}
                  onChange={handleApplicationChange}
                />
                
                <button type="submit" disabled={applying} className="apply-btn">
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
