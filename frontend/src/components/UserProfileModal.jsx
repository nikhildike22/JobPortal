import React, { useState, useEffect } from 'react';
import { authAPI } from '../api';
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
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <div className="p-8 text-center">
            <div className="text-gray-500">Loading profile...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <div className="p-6 flex justify-end">
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <FaTimes className="h-6 w-6" />
            </button>
          </div>
          <div className="px-6 pb-8">
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error || 'User not found'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 rounded-t-lg">
          <div className="flex justify-end">
            <button onClick={onClose} className="text-white hover:text-gray-200">
              <FaTimes className="h-6 w-6" />
            </button>
          </div>
          <h1 className="text-2xl font-bold text-white">{user.name}</h1>
          <p className="text-indigo-100">{user.userType === 'jobSeeker' ? 'Job Seeker' : 'Employer'}</p>
        </div>

        <div className="p-6 space-y-6">
          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Contact Information</h3>
            <div className="grid grid-cols-1 gap-3">
              <div className="flex items-center">
                <FaEnvelope className="text-indigo-600 mr-3" />
                <div>
                  <span className="block text-xs text-gray-500">Email</span>
                  <span className="text-sm text-gray-900">{user.email}</span>
                </div>
              </div>
              {user.phone && (
                <div className="flex items-center">
                  <FaPhone className="text-indigo-600 mr-3" />
                  <div>
                    <span className="block text-xs text-gray-500">Phone</span>
                    <span className="text-sm text-gray-900">{user.phone}</span>
                  </div>
                </div>
              )}
              {user.location && (
                <div className="flex items-center">
                  <FaMapMarkerAlt className="text-indigo-600 mr-3" />
                  <div>
                    <span className="block text-xs text-gray-500">Location</span>
                    <span className="text-sm text-gray-900">{user.location}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Job Seeker Info */}
          {user.userType === 'jobSeeker' && (
            <>
              {user.skills && user.skills.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {user.skills.map((skill, index) => (
                      <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {user.experience && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Experience</h3>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{user.experience}</p>
                </div>
              )}

              {/* Resume Section */}
              {(user.resumeUrl || applicationData?.resume) && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Resume</h3>
                  <div className="space-y-2">
                    {user.resumeUrl && (
                      <button 
                        onClick={handleDownloadResume}
                        className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                      >
                        <FaFile className="mr-2" /> Download Resume
                      </button>
                    )}
                    {applicationData?.resume && (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700">Resume/CV Submitted:</p>
                        <p className="text-sm text-gray-600 mt-1">{applicationData.resume}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Cover Letter Section */}
              {applicationData?.coverLetter && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Cover Letter</h3>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{applicationData.coverLetter}</p>
                </div>
              )}
            </>
          )}

          {/* Employer Info */}
          {user.userType === 'employer' && (
            <>
              {user.companyCName && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Company Information</h3>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <FaBriefcase className="text-indigo-600 mr-3" />
                      <div>
                        <span className="block text-xs text-gray-500">Company Name</span>
                        <span className="text-sm text-gray-900">{user.companyCName}</span>
                      </div>
                    </div>
                    {user.website && (
                      <div>
                        <span className="block text-xs text-gray-500">Website</span>
                        <a 
                          href={user.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-indigo-600 hover:text-indigo-800"
                        >
                          {user.website}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {user.companyDescription && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Company Description</h3>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{user.companyDescription}</p>
                </div>
              )}
            </>
          )}

          {/* Rating */}
          {user.averageRating > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Rating</h3>
              <div className="flex items-center">
                <span className="text-lg mr-2">
                  {'⭐'.repeat(Math.round(user.averageRating))}
                </span>
                <span className="text-sm text-gray-600">
                  {user.averageRating.toFixed(1)}/5 ({user.totalRatings} reviews)
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
