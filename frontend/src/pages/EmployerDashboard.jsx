import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobAPI, applicationAPI, authAPI, interviewerAPI } from '../api';
import { useToast } from '../components/Toast';
import UserProfileModal from '../components/UserProfileModal';
import { FaPlus, FaEdit, FaTrash, FaBriefcase, FaUsers, FaMapMarkerAlt, FaMoneyBill, FaBuilding, FaEnvelope } from 'react-icons/fa';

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
  const [interviewers, setInterviewers] = useState([]);
  const [activeTab, setActiveTab] = useState('jobs');
  const [showInterviewerForm, setShowInterviewerForm] = useState(false);
  const [interviewerFormData, setInterviewerFormData] = useState({ name: '', email: '', password: '', phone: '' });
  const toast = useToast();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    salary: '',
    salaryMin: '',
    salaryMax: '',
    location: '',
    jobType: 'Full-time',
    category: '',
    experienceLevel: 'Entry',
    skills: ''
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
      const userId = localStorage.getItem('userId');
      const response = await interviewerAPI.getInterviewersByEmployer(userId);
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
        skills: formData.skills ? formData.skills.split(',').map(s => s.trim()) : []
      };
      
      if (editingJobId) {
        await jobAPI.updateJob(editingJobId, jobData, token);
        toast.success('Job updated successfully!');
      } else {
        await jobAPI.createJob(jobData, token);
        toast.success('Job posted successfully!');
      }
      
      setFormData({
        title: '',
        description: '',
        salary: '',
        salaryMin: '',
        salaryMax: '',
        location: '',
        jobType: 'Full-time',
        category: '',
        experienceLevel: 'Entry',
        skills: ''
      });
      setEditingJobId(null);
      setShowJobForm(false);
      fetchCompanyJobs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save job');
    }
  };

  const handleEditJob = (job) => {
    setFormData({
      title: job.title,
      description: job.description,
      salary: job.salary,
      salaryMin: job.salaryMin || '',
      salaryMax: job.salaryMax || '',
      location: job.location,
      jobType: job.jobType,
      category: job.category || '',
      experienceLevel: job.experienceLevel,
      skills: job.skills ? job.skills.join(', ') : ''
    });
    setEditingJobId(job._id);
    setShowJobForm(true);
    setActiveTab('jobs');
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await jobAPI.deleteJob(jobId, token);
        toast.success('Job deleted successfully!');
        if (selectedJob === jobId) {
          setSelectedJob(null);
          setApplications([]);
        }
        fetchCompanyJobs();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete job');
      }
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      title: '',
      description: '',
      salary: '',
      salaryMin: '',
      salaryMax: '',
      location: '',
      jobType: 'Full-time',
      category: '',
      experienceLevel: 'Entry',
      skills: ''
    });
    setEditingJobId(null);
    setShowJobForm(false);
  };

  const handleSelectJob = async (jobId) => {
    setSelectedJob(jobId);
    setActiveTab('applications');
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
      toast.success(`Application ${status}! The applicant has been notified.`);
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleAssignInterviewer = async (applicationId, interviewerId) => {
    if (!interviewerId) return;
    try {
      await interviewerAPI.assignToApplication(applicationId, interviewerId, token);
      const response = await applicationAPI.getJobApplications(selectedJob, token);
      setApplications(response.data);
      toast.success('Interviewer assigned! The applicant has been notified.');
    } catch (error) {
      toast.error('Failed to assign interviewer');
    }
  };

  const handleInterviewerFormChange = (e) => {
    const { name, value } = e.target;
    setInterviewerFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRegisterInterviewer = async (e) => {
    e.preventDefault();
    try {
      await interviewerAPI.register(interviewerFormData);
      toast.success('Interviewer registered successfully!');
      setInterviewerFormData({ name: '', email: '', password: '', phone: '' });
      setShowInterviewerForm(false);
      fetchInterviewers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to register interviewer');
    }
  };

  const handleViewApplicantProfile = (applicant, applicationData) => {
    setSelectedUserId(applicant?._id);
    setSelectedApplicationData(applicationData);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      case 'reviewing': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold">Employer Dashboard</h1>
              <p className="mt-1 opacity-90">{userInfo?.companyCName || 'Your Company'}</p>
            </div>
            <div className="mt-4 md:mt-0 flex gap-4">
              <div className="bg-white/20 rounded-lg px-4 py-2">
                <div className="text-2xl font-bold">{jobs.length}</div>
                <div className="text-sm opacity-80">Active Jobs</div>
              </div>
              <div className="bg-white/20 rounded-lg px-4 py-2">
                <div className="text-2xl font-bold">{applications.length}</div>
                <div className="text-sm opacity-80">Applications</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('jobs')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'jobs' 
                ? 'bg-indigo-600 text-white shadow-lg' 
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            <FaBriefcase className="inline mr-2" />
            Jobs
          </button>
          <button
            onClick={() => selectedJob && setActiveTab('applications')}
            disabled={!selectedJob}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'applications' 
                ? 'bg-indigo-600 text-white shadow-lg' 
                : 'bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            <FaUsers className="inline mr-2" />
            Applications {selectedJob && `(${applications.length})`}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Jobs List / Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Posted Jobs</h2>
                <button 
                  onClick={() => !showJobForm ? setShowJobForm(true) : handleCancelEdit()} 
                  className="flex items-center gap-2 bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <FaPlus className="text-sm" />
                  <span className="text-sm">New Job</span>
                </button>
              </div>

              {/* Job Form Modal */}
              {showJobForm && (
                <div className="mb-4 bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-lg border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    {editingJobId ? 'Edit Job' : 'Post New Job'}
                  </h3>
                  
                  <form onSubmit={handleSubmitJob} className="space-y-3">
                    <input
                      type="text"
                      name="title"
                      placeholder="Job Title *"
                      value={formData.title}
                      onChange={handleFormChange}
                      required
                      className="form-input text-sm"
                    />
                    
                    <textarea
                      name="description"
                      placeholder="Job Description *"
                      rows="3"
                      value={formData.description}
                      onChange={handleFormChange}
                      required
                      className="form-input text-sm"
                    />
                    
                    <input
                      type="text"
                      name="skills"
                      placeholder="Skills (comma separated, e.g., JavaScript, React, Node.js)"
                      value={formData.skills}
                      onChange={handleFormChange}
                      className="form-input text-sm"
                    />
                    
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        name="salary"
                        placeholder="Salary *"
                        value={formData.salary}
                        onChange={handleFormChange}
                        required
                        className="form-input text-sm"
                      />
                      <input
                        type="text"
                        name="location"
                        placeholder="Location *"
                        value={formData.location}
                        onChange={handleFormChange}
                        required
                        className="form-input text-sm"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <select 
                        name="jobType" 
                        value={formData.jobType} 
                        onChange={handleFormChange}
                        className="form-input text-sm"
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Freelance">Freelance</option>
                      </select>
                      
                      <select 
                        name="experienceLevel" 
                        value={formData.experienceLevel} 
                        onChange={handleFormChange}
                        className="form-input text-sm"
                      >
                        <option value="Entry">Entry Level</option>
                        <option value="Mid">Mid Level</option>
                        <option value="Senior">Senior Level</option>
                      </select>
                    </div>
                    
                    <div className="flex gap-2 pt-2">
                      <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium">
                        {editingJobId ? 'Update' : 'Post Job'}
                      </button>
                      <button type="button" onClick={handleCancelEdit} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors text-sm">
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Jobs List */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {jobs.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FaBriefcase className="mx-auto h-12 w-12 text-gray-300 mb-2" />
                    <p className="text-sm">No jobs posted yet.</p>
                    <p className="text-xs">Click "New Job" to post your first job</p>
                  </div>
                ) : (
                  jobs.map(job => (
                    <div 
                      key={job._id} 
                      className={`p-3 rounded-lg cursor-pointer border-2 transition-all ${
                        selectedJob === job._id 
                          ? 'border-indigo-500 bg-indigo-50' 
                          : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                      }`}
                      onClick={() => handleSelectJob(job._id)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 text-sm truncate">{job.title}</h4>
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                            <FaMapMarkerAlt className="text-gray-400" />
                            <span>{job.location}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                            <span className="bg-gray-100 px-2 py-0.5 rounded">{job.jobType}</span>
                            <span className="text-indigo-600 font-medium">{job.applications?.length || 0} apps</span>
                          </div>
                        </div>
                        <div className="flex gap-1 ml-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleEditJob(job); }}
                            className="p-1.5 bg-green-100 text-green-600 rounded hover:bg-green-200 transition-colors"
                            title="Edit job"
                          >
                            <FaEdit className="text-xs" />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteJob(job._id); }}
                            className="p-1.5 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
                            title="Delete job"
                          >
                            <FaTrash className="text-xs" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Applications Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md p-6">
              {selectedJob ? (
                <>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">Applications</h2>
                    <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">
                      {applications.length} total
                    </span>
                  </div>
                  
                  <div className="space-y-4">
                    {applications.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <FaUsers className="mx-auto h-12 w-12 text-gray-300 mb-2" />
                        <p>No applications yet</p>
                      </div>
                    ) : (
                      applications.map(app => (
                        <div key={app._id} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h4 className="font-semibold text-gray-900">{app.applicant?.name}</h4>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(app.status)}`}>
                                  {app.status}
                                </span>
                              </div>
                              
                              <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-2">
                                <div className="flex items-center gap-1">
                                  <FaEnvelope className="text-gray-400" />
                                  <span>{app.applicant?.email}</span>
                                </div>
                              </div>
                              
                              {app.applicant?.skills && app.applicant.skills.length > 0 && (
                                <div className="flex flex-wrap gap-1 mb-2">
                                  {app.applicant.skills.slice(0, 5).map((skill, idx) => (
                                    <span key={idx} className="text-xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              )}
                              
                              <p className="text-xs text-gray-500">
                                Applied on {new Date(app.appliedDate).toLocaleDateString()}
                              </p>
                            </div>
                            
                            <div className="flex flex-col gap-2">
                              {/* Status Select */}
                              <select
                                value={app.status}
                                onChange={(e) => handleUpdateApplicationStatus(app._id, e.target.value)}
                                className="form-input text-sm"
                              >
                                <option value="applied">Applied</option>
                                <option value="reviewing">Reviewing</option>
                                <option value="accepted">Accepted</option>
                                <option value="rejected">Rejected</option>
                              </select>
                              
                              {/* Actions */}
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => handleViewApplicantProfile(app.applicant, app)}
                                  className="flex-1 bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                                >
                                  View Profile
                                </button>
                                
                                {app.interviewer ? (
                                  <div className="flex items-center gap-2 bg-green-100 text-green-800 px-3 py-2 rounded-lg text-sm">
                                    <FaUsers className="text-xs" />
                                    <span className="hidden md:inline">
                                      {app.interviewer.name || app.interviewer.email}
                                    </span>
                                  </div>
                                ) : (
                                  <select
                                    onChange={e => handleAssignInterviewer(app._id, e.target.value)}
                                    defaultValue=""
                                    className="form-input text-sm"
                                  >
                                    <option value="" disabled>Assign</option>
                                    {interviewers.map(intv => (
                                      <option key={intv._id} value={intv._id}>{intv.name}</option>
                                    ))}
                                  </select>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-16 text-gray-500">
                  <FaBriefcase className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                  <p className="text-lg font-medium">Select a job to view applications</p>
                  <p className="text-sm">Choose a job from the list on the left</p>
                </div>
              )}
            </div>
          </div>

          {/* Interviewers Tab */}
        </div>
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
