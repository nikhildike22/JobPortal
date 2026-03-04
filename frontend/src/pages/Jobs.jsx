import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { jobAPI } from '../api';
import JobCard from '../components/JobCard';
import '../styles/Jobs.css';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    location: '',
    jobType: '',
    category: ''
  });
  const token = localStorage.getItem('token');

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      const config = {
        params: filters
      };
      
      if (token) {
        config.headers = { Authorization: `Bearer ${token}` };
      }
      
      const response = await axios.get(`${API_URL}/jobs`, config);
      setJobs(response.data);
    } catch (error) {
      console.log('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [filters.location, filters.jobType, filters.category, token]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="jobs-page">
      <div className="jobs-header">
        <h1>Find Your Dream Job</h1>
        <p>Discover thousands of job opportunities</p>
      </div>

      <div className="filters-section">
        <input
          type="text"
          name="location"
          placeholder="Location"
          value={filters.location}
          onChange={handleFilterChange}
        />
        
        <select
          name="jobType"
          value={filters.jobType}
          onChange={handleFilterChange}
        >
          <option value="">All Job Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Contract">Contract</option>
          <option value="Freelance">Freelance</option>
        </select>
        
        <input
          type="text"
          name="category"
          placeholder="Category"
          value={filters.category}
          onChange={handleFilterChange}
        />
      </div>

      <div className="jobs-container">
        {loading ? (
          <div className="loading">Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <div className="no-jobs">No jobs found. Try adjusting your filters.</div>
        ) : (
          <div className="jobs-grid">
            {jobs.map(job => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
