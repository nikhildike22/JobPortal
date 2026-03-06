import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { interviewerAPI } from '../api';
import { useToast } from '../components/Toast';

export default function InterviewerDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [decisions, setDecisions] = useState({});
  const navigate = useNavigate();
  const interviewerToken = localStorage.getItem('interviewerToken');
  const interviewerName = localStorage.getItem('interviewerName');
  const toast = useToast();

  useEffect(() => {
    if (!interviewerToken) {
      navigate('/interviewer-login');
      return;
    }
    
    const fetchAssignedApplications = async () => {
      try {
        const response = await interviewerAPI.getAllAssignedApplications(interviewerToken);
        setApplications(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch assigned applications');
        setLoading(false);
      }
    };
    fetchAssignedApplications();
  }, [interviewerToken, navigate]);

  const handleDecision = async (applicationId, decisionValue) => {
    try {
      await interviewerAPI.makeDecision(applicationId, decisionValue, interviewerToken);
      setDecisions(prev => ({ ...prev, [applicationId]: decisionValue }));
      toast.success(`Application ${decisionValue}! The applicant has been notified.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit decision');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'reviewing': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
    </div>
  );
  
  if (error) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-red-500">{error}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-8 mb-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold">Interviewer Dashboard</h1>
              <p className="mt-1 opacity-90">Welcome, {interviewerName || 'Interviewer'}</p>
            </div>
            <div className="mt-4 md:mt-0">
              <div className="bg-white/20 rounded-lg px-4 py-2">
                <div className="text-2xl font-bold">{applications.length}</div>
                <div className="text-sm opacity-80">Assigned Applications</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {applications.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-500">No applications assigned to you yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {applications.map(app => (
              <div key={app._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                {/* Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">Applicant: {app.applicant?.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                  {/* Applicant Info */}
                  <div className="p-6 border-r border-gray-200">
                    <h4 className="text-sm font-semibold text-indigo-600 mb-4 uppercase tracking-wide">Applicant Information</h4>
                    <div className="space-y-3">
                      <div className="flex">
                        <span className="text-sm font-medium text-gray-500 w-24">Email:</span>
                        <span className="text-sm text-gray-900">{app.applicant?.email}</span>
                      </div>
                      <div className="flex">
                        <span className="text-sm font-medium text-gray-500 w-24">Phone:</span>
                        <span className="text-sm text-gray-900">{app.applicant?.phone || 'N/A'}</span>
                      </div>
                      <div className="flex">
                        <span className="text-sm font-medium text-gray-500 w-24">Experience:</span>
                        <span className="text-sm text-gray-900">{app.applicant?.experience || 'N/A'}</span>
                      </div>
                      <div className="flex">
                        <span className="text-sm font-medium text-gray-500 w-24">Location:</span>
                        <span className="text-sm text-gray-900">{app.applicant?.location || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-500 block mb-1">Skills:</span>
                        <div className="flex flex-wrap gap-1">
                          {app.applicant?.skills?.length > 0 
                            ? app.applicant.skills.map((skill, idx) => (
                                <span key={idx} className="text-xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">
                                  {skill}
                                </span>
                              ))
                            : 'N/A'
                          }
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-500 block mb-1">Resume:</span>
                        {app.applicant?.resumeUrl ? (
                          <a 
                            href={app.applicant.resumeUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-indigo-600 hover:text-indigo-800"
                          >
                            View Resume
                          </a>
                        ) : app.resume ? (
                          <a 
                            href={app.resume} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-indigo-600 hover:text-indigo-800"
                          >
                            View Resume
                          </a>
                        ) : (
                          <span className="text-sm text-gray-500">No resume uploaded</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Job Info */}
                  <div className="p-6">
                    <h4 className="text-sm font-semibold text-green-600 mb-4 uppercase tracking-wide">Job Details</h4>
                    <div className="space-y-3">
                      <div className="flex">
                        <span className="text-sm font-medium text-gray-500 w-24">Job Title:</span>
                        <span className="text-sm text-gray-900">{app.job?.title}</span>
                      </div>
                      <div className="flex">
                        <span className="text-sm font-medium text-gray-500 w-24">Company:</span>
                        <span className="text-sm text-gray-900">{app.job?.company?.companyCName}</span>
                      </div>
                      <div className="flex">
                        <span className="text-sm font-medium text-gray-500 w-24">Location:</span>
                        <span className="text-sm text-gray-900">{app.job?.location || 'N/A'}</span>
                      </div>
                      <div className="flex">
                        <span className="text-sm font-medium text-gray-500 w-24">Job Type:</span>
                        <span className="text-sm text-gray-900">{app.job?.jobType}</span>
                      </div>
                      <div className="flex">
                        <span className="text-sm font-medium text-gray-500 w-24">Experience:</span>
                        <span className="text-sm text-gray-900">{app.job?.experienceLevel}</span>
                      </div>
                      <div className="flex">
                        <span className="text-sm font-medium text-gray-500 w-24">Salary:</span>
                        <span className="text-sm text-gray-900">{app.job?.salary || 'Not specified'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Extra Details */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                  {app.coverLetter && (
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Cover Letter</h4>
                      <p className="text-sm text-gray-600 whitespace-pre-wrap">{app.coverLetter}</p>
                    </div>
                  )}
                  
                  {app.job?.description && (
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Job Description</h4>
                      <p className="text-sm text-gray-600 whitespace-pre-wrap">{app.job.description}</p>
                    </div>
                  )}
                  
                  {app.job?.requirements?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Requirements</h4>
                      <p className="text-sm text-gray-600">{app.job.requirements.join(', ')}</p>
                    </div>
                  )}
                </div>

                {/* Meta & Actions */}
                <div className="px-6 py-4 bg-gray-100 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                      <span>Applied on: {new Date(app.appliedDate).toLocaleDateString()}</span>
                      <span className="ml-4">Your Decision: <strong className="text-gray-900">{app.interviewerDecision || 'Pending'}</strong></span>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => handleDecision(app._id, 'accepted')}
                        disabled={decisions[app._id] === 'accepted' || app.interviewerDecision === 'accepted'}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                      >
                        Accept Candidate
                      </button>
                      <button 
                        onClick={() => handleDecision(app._id, 'rejected')}
                        disabled={decisions[app._id] === 'rejected' || app.interviewerDecision === 'rejected'}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                      >
                        Reject Candidate
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
