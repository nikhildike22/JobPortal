import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaBuilding, FaGlobe, FaMapMarkerAlt, FaBriefcase } from 'react-icons/fa';
import { applicationAPI } from '../api';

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
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'reviewing': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-gray-500">Loading...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Applications</h1>
        
        {applications.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-500 mb-4">You haven't applied for any jobs yet.</p>
            <Link 
              to="/jobs" 
              className="inline-block bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700"
            >
              Browse Jobs
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map(app => (
              <div key={app._id} className="bg-white rounded-lg shadow-md p-5 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{app.job?.title}</h3>
                    <div className="flex items-center text-gray-600 mt-1">
                      <FaBuilding className="mr-2 text-indigo-600" />
                      <span>{app.job?.company?.companyCName}</span>
                    </div>
                    {app.job?.company?.website && (
                      <a 
                        href={app.job.company.website} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center mt-1"
                      >
                        <FaGlobe className="mr-1" /> {app.job.company.website}
                      </a>
                    )}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                    {app.status}
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <FaMapMarkerAlt className="mr-1 text-gray-400" />
                    <span>{app.job?.location}</span>
                  </div>
                  <div className="flex items-center">
                    <FaBriefcase className="mr-1 text-gray-400" />
                    <span>{app.job?.jobType}</span>
                  </div>
                </div>
                
                <p className="text-gray-500 text-sm mt-3">
                  Applied on {new Date(app.appliedDate).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
