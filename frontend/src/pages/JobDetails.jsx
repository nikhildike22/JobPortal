import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { applicationAPI } from '../api';
import { useToast } from '../components/Toast';
import { FaMapMarkerAlt, FaBriefcase, FaGraduationCap, FaMoneyBillWave, FaBuilding, FaGlobe, FaEnvelope, FaPhone, FaFileAlt } from 'react-icons/fa';

export default function JobDetails() {
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);
  const [applicationForm, setApplicationForm] = useState({
    phoneNumber: '',
    email: ''
  });
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userType = localStorage.getItem('userType');
  const toast = useToast();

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
      toast.warning('You have already applied for this job');
      return;
    }

    setApplying(true);
    try {
      await applicationAPI.applyJob(id, applicationForm, token);
      toast.success('Application submitted successfully! The employer has been notified.');
      setApplicationForm({ phoneNumber: '', email: '' });
      fetchJob();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-gray-500">Loading...</div>
    </div>
  );
  
  if (error) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-red-500">{error}</div>
    </div>
  );
  
  if (!job) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-gray-500">Job not found</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Job Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="mb-4">
            <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
            <div className="flex items-center mt-2 text-gray-600">
              <FaBuilding className="mr-2 text-indigo-600" />
              <span className="font-medium">{job.company?.companyCName}</span>
            </div>
            {job.company?.website && (
              <a 
                href={job.company.website} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-indigo-600 hover:text-indigo-800 flex items-center mt-1"
              >
                <FaGlobe className="mr-1" /> Visit Website
              </a>
            )}
            {job.company?.companyDescription && (
              <p className="text-gray-600 mt-2">{job.company.companyDescription}</p>
            )}
          </div>

          {/* Job Info Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
            <div className="flex items-center">
              <FaMapMarkerAlt className="text-gray-400 mr-2" />
              <div>
                <span className="block text-xs text-gray-500">Location</span>
                <span className="text-sm font-medium text-gray-900">{job.location}</span>
              </div>
            </div>
            <div className="flex items-center">
              <FaBriefcase className="text-gray-400 mr-2" />
              <div>
                <span className="block text-xs text-gray-500">Job Type</span>
                <span className="text-sm font-medium text-gray-900">{job.jobType}</span>
              </div>
            </div>
            <div className="flex items-center">
              <FaMoneyBillWave className="text-gray-400 mr-2" />
              <div>
                <span className="block text-xs text-gray-500">Salary</span>
                <span className="text-sm font-medium text-gray-900">{job.salary}</span>
              </div>
            </div>
            <div className="flex items-center">
              <FaGraduationCap className="text-gray-400 mr-2" />
              <div>
                <span className="block text-xs text-gray-500">Experience</span>
                <span className="text-sm font-medium text-gray-900">{job.experienceLevel}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Job Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Job Description</h3>
                <p className="text-gray-600 whitespace-pre-wrap">{job.description}</p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  {job.requirements?.map((req, index) => (
                    <li key={index}>{req}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Apply Section */}
          <div>
            {userType === 'jobSeeker' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Apply Now</h3>
                {job.isApplied ? (
                  <div className="bg-green-50 border border-green-200 rounded-md p-4">
                    <p className="text-green-800 font-medium">✓ You have already applied for this job</p>
                    {job.applicationStatus && (
                      <p className="text-green-700 mt-2">Status: <strong>{job.applicationStatus}</strong></p>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleApplySubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Your Email</label>
                      <input
                        type="email"
                        name="email"
                        value={applicationForm.email}
                        onChange={handleApplicationChange}
                        required
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={applicationForm.phoneNumber}
                        onChange={handleApplicationChange}
                        required
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    
                    <button
                      type="submit"
                      disabled={applying}
                      className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                      {applying ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
