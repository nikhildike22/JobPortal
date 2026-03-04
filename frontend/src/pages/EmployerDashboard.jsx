import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobAPI, applicationAPI, authAPI, interviewerAPI } from '../api';
import UserProfileModal from '../components/UserProfileModal';
import '../styles/Dashboard.css';

export default function EmployerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showJobForm, setShowJobForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [editingJobId, setEditingJobId] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedApplicationData, setSelectedApplicationData] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    salary: '',
    salaryMin: '',
    salaryMax: '',
    location: '',
    jobType: 'Full-time',
    category: '',
    experienceLevel: 'Entry'
  });
  
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const fetchCompanyInfo = async () => {
    try {
      const response = await authAPI.getProfile(token);
      setUserInfo(response.data);
    } catch (error) {
      console.log('Failed to fetch user info');
    }
  };

  const fetchCompanyJobs = async () => {
    try {
      const response = await jobAPI.getCompanyJobs(token);
      setJobs(response.data);
      setLoading(false);
    } catch (error) {
      console.log('Failed to fetch jobs');
      setLoading(false);
    }
  };

  const fetchInterviewers = async () => {
    try {
      const response = await interviewerAPI.getAllInterviewers(token);
      setInterviewers(response.data);
    } catch (error) {
      console.log('Failed to fetch interviewers');
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
    } else {
      fetchCompanyInfo();
      fetchCompanyJobs();
      fetchInterviewers();
    }
  }, [token, navigate]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitJob = async (e) => {
    e.preventDefault();
    try {
      const jobData = {
        ...formData,
        requirements: formData.requirements.split(',').map(req => req.trim())
      };
      
      if (editingJobId) {
        // Update existing job
        await jobAPI.updateJob(editingJobId, jobData, token);
        alert('Job updated successfully!');
      } else {
        // Create new job
        await jobAPI.createJob(jobData, token);
        alert('Job posted successfully!');
      }
      
      setFormData({
        title: '',
        description: '',
        requirements: '',
        salary: '',
        salaryMin: '',
        salaryMax: '',
        location: '',
        jobType: 'Full-time',
        category: '',
        experienceLevel: 'Entry'
      });
      setEditingJobId(null);
      setShowJobForm(false);
      fetchCompanyJobs();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save job');
    }
  };

  const handleEditJob = (job) => {
    setFormData({
      title: job.title,
      description: job.description,
      requirements: job.requirements.join(', '),
      salary: job.salary,
      salaryMin: job.salaryMin || '',
      salaryMax: job.salaryMax || '',
      location: job.location,
      jobType: job.jobType,
      category: job.category,
      experienceLevel: job.experienceLevel
    });
    setEditingJobId(job._id);
    setShowJobForm(true);
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await jobAPI.deleteJob(jobId, token);
        alert('Job deleted successfully!');
        if (selectedJob === jobId) {
          setSelectedJob(null);
          setApplications([]);
        }
        fetchCompanyJobs();
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to delete job');
      }
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      title: '',
      description: '',
      requirements: '',
      salary: '',
      salaryMin: '',
      salaryMax: '',
      location: '',
      jobType: 'Full-time',
      category: '',
      experienceLevel: 'Entry'
    });
    setEditingJobId(null);
    setShowJobForm(false);
  };

  const handleSelectJob = async (jobId) => {
    setSelectedJob(jobId);
    try {
      const response = await applicationAPI.getJobApplications(jobId, token);
      setApplications(response.data);
    } catch (error) {
      console.log('Failed to fetch applications');
    }
  };

  const handleUpdateApplicationStatus = async (applicationId, status) => {
    try {
      await applicationAPI.updateApplicationStatus(applicationId, status, token);
      const response = await applicationAPI.getJobApplications(selectedJob, token);
      setApplications(response.data);
      alert('Application status updated!');
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const handleAssignInterviewer = async (applicationId, interviewerId) => {
    try {
      await interviewerAPI.assignToApplication(applicationId, interviewerId, token);
      const response = await applicationAPI.getJobApplications(selectedJob, token);
      setApplications(response.data);
      alert('Interviewer assigned!');
    } catch (error) {
      alert('Failed to assign interviewer');
    }
  };

  const handleViewApplicantProfile = (applicant, applicationData) => {
    setSelectedUserId(applicant?._id);
    setSelectedApplicationData(applicationData);
  };

  const [interviewers, setInterviewers] = useState([]);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="employer-dashboard">
      <div className="dashboard-header">
        <h1>Employer Dashboard</h1>
        <p className="company-name">{userInfo?.companyCName}</p>
      </div>

      <div className="dashboard-content">
        <div className="jobs-section">
          <div className="section-header">
            <h2>Posted Jobs</h2>
            <button onClick={() => !showJobForm ? setShowJobForm(true) : handleCancelEdit()} className="post-btn">
              {showJobForm ? 'Cancel' : 'Post New Job'}
            </button>
          </div>

          {showJobForm && (
            <form onSubmit={handleSubmitJob} className="job-form">
              <h3>{editingJobId ? 'Edit Job' : 'Post New Job'}</h3>
              
              <input
                type="text"
                name="title"
                placeholder="Job Title"
                value={formData.title}
                onChange={handleFormChange}
                required
              />
              
              <textarea
                name="description"
                placeholder="Job Description"
                rows="5"
                value={formData.description}
                onChange={handleFormChange}
                required
              />
              
              <input
                type="text"
                name="requirements"
                placeholder="Requirements (comma separated)"
                value={formData.requirements}
                onChange={handleFormChange}
              />
              
              <div className="form-row">
                <input
                  type="text"
                  name="salary"
                  placeholder="Salary Range (e.g., 50k-80k)"
                  value={formData.salary}
                  onChange={handleFormChange}
                  required
                />
                <input
                  type="number"
                  name="salaryMin"
                  placeholder="Min Salary"
                  value={formData.salaryMin}
                  onChange={handleFormChange}
                />
                <input
                  type="number"
                  name="salaryMax"
                  placeholder="Max Salary"
                  value={formData.salaryMax}
                  onChange={handleFormChange}
                />
              </div>
              
              <input
                type="text"
                name="location"
                placeholder="Location"
                value={formData.location}
                onChange={handleFormChange}
                required
              />
              
              <input
                type="text"
                name="category"
                placeholder="Category"
                value={formData.category}
                onChange={handleFormChange}
              />
              
              <div className="form-row">
                <select name="jobType" value={formData.jobType} onChange={handleFormChange}>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Freelance">Freelance</option>
                </select>
                
                <select name="experienceLevel" value={formData.experienceLevel} onChange={handleFormChange}>
                  <option value="Entry">Entry Level</option>
                  <option value="Mid">Mid Level</option>
                  <option value="Senior">Senior Level</option>
                </select>
              </div>
              
              <div className="form-actions">
                <button type="submit">{editingJobId ? 'Update Job' : 'Post Job'}</button>
                <button type="button" onClick={handleCancelEdit} className="cancel-btn">Cancel</button>
              </div>
            </form>
          )}

          <div className="jobs-list">
            {jobs.length === 0 ? (
              <p>No jobs posted yet. Post your first job!</p>
            ) : (
              jobs.map(job => (
                <div key={job._id} className="job-card-container">
                  <div
                    className={`job-item ${selectedJob === job._id ? 'active' : ''}`}
                    onClick={() => handleSelectJob(job._id)}
                  >
                    <div className="job-details">
                      <h4>{job.title}</h4>
                      <p className="job-location">{job.location}</p>
                      <p className="job-info">{job.jobType} • {job.experienceLevel}</p>
                      <p className="job-salary">{job.salary}</p>
                      <span className="apps-count">{job.applications?.length} applications</span>
                    </div>
                  </div>
                  <div className="job-actions">
                    <button 
                      className="edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditJob(job);
                      }}
                      title="Edit job"
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteJob(job._id);
                      }}
                      title="Delete job"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {selectedJob && (
          <div className="applications-section">
            <h2>Applications for Selected Job</h2>
            <div className="applications-list">
              {applications.length === 0 ? (
                <p>No applications yet</p>
              ) : (
                applications.map(app => (
                  <div key={app._id} className="app-card">
                    <div className="app-info">
                      <h4>{app.applicant?.name}</h4>
                      <p>{app.applicant?.email}</p>
                      <p>{app.applicant?.phone}</p>
                      {app.applicant?.skills && app.applicant.skills.length > 0 && (
                        <div className="app-skills">
                          {app.applicant.skills.slice(0, 3).map((skill, idx) => (
                            <span key={idx} className="skill-tag">{skill}</span>
                          ))}
                        </div>
                      )}
                      <p className="applied-date">Applied: {new Date(app.appliedDate).toLocaleDateString()}</p>
                    </div>
                    <div className="app-actions">
                      <button 
                        className="view-profile-btn"
                        onClick={() => handleViewApplicantProfile(app.applicant, app)}
                        title="View full profile and resume"
                      >
                        👤 View Profile
                      </button>
                      {(app.resume || app.applicant?.resumeUrl) && (
                        <a 
                          href="#"
                          className="view-resume-link"
                          onClick={(e) => {
                            e.preventDefault();
                            handleViewApplicantProfile(app.applicant, app);
                          }}
                          title="View resume details"
                        >
                          📄 Resume
                        </a>
                      )}
                      <select
                        value={app.status}
                        onChange={(e) => handleUpdateApplicationStatus(app._id, e.target.value)}
                        className="status-select"
                        title="Update application status"
                      >
                        <option value="applied">Applied</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                      {app.interviewer ? (
                        <div className="assigned-interviewer">
                          <span>Assigned Interviewer: {app.interviewer.name || app.interviewer.email}</span>
                          <div className="assigned-user-details">
                            <h5>User Details</h5>
                            <p>Name: {app.applicant?.name}</p>
                            <p>Email: {app.applicant?.email}</p>
                            <p>Phone: {app.applicant?.phone}</p>
                            <p>Skills: {app.applicant?.skills?.join(', ')}</p>
                            <p>Experience: {app.applicant?.experience}</p>
                            <p>Location: {app.applicant?.location}</p>
                            <p>Resume: {app.applicant?.resumeUrl ? <a href={app.applicant.resumeUrl} target="_blank" rel="noopener noreferrer">Download</a> : 'N/A'}</p>
                            <p>Cover Letter: {app.coverLetter}</p>
                          </div>
                        </div>
                      ) : (
                        <select
                          onChange={e => handleAssignInterviewer(app._id, e.target.value)}
                          defaultValue=""
                          className="assign-interviewer-select"
                        >
                          <option value="" disabled>Assign Interviewer</option>
                          {interviewers.map(intv => (
                            <option key={intv._id} value={intv._id}>{intv.name} ({intv.email})</option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {selectedUserId && (
        <UserProfileModal 
          userId={selectedUserId}
          applicationData={selectedApplicationData}
          onClose={() => {
            setSelectedUserId(null);
            setSelectedApplicationData(null);
          }}
        />
      )}
    </div>
  );
}
