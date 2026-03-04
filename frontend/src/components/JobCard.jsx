import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/JobCard.css';
import { FaMapMarkerAlt, FaBriefcase, FaMoneyBillWave, FaBuilding, FaGlobe } from 'react-icons/fa';

export default function JobCard({ job }) {
  const navigate = useNavigate();
  
  return (
    <div className="job-card" onClick={() => navigate(`/job/${job._id}`)}>
      <div className="job-card-header">
        <div className="header-title">
          <h3>{job.title}</h3>
          {job.isApplied && (
            <span className="applied-badge">Applied</span>
          )}
        </div>
        <span className="job-type">{job.jobType}</span>
      </div>
      
      <div className="company-section">
        <FaBuilding className="company-icon" />
        <div className="company-info-wrapper">
          <p className="company-name">{job.company?.companyCName || 'Company Name'}</p>
          {job.company?.website && (
            <a href={job.company.website} target="_blank" rel="noopener noreferrer" className="company-website" onClick={(e) => e.stopPropagation()}>
              <FaGlobe className="website-icon" />
              {job.company.website}
            </a>
          )}
        </div>
      </div>
      
      <div className="job-details">
        <div className="detail">
          <FaMapMarkerAlt className="icon" />
          <span>{job.location}</span>
        </div>
        <div className="detail">
          <FaBriefcase className="icon" />
          <span>{job.experienceLevel}</span>
        </div>
        <div className="detail">
          <FaMoneyBillWave className="icon" />
          <span>{job.salary}</span>
        </div>
      </div>
      
      <p className="description">{job.description.substring(0, 100)}...</p>
      
      <div className="card-footer">
        <span className="category">{job.category}</span>
        <button className="view-btn">View Details</button>
      </div>
    </div>
  );
}
