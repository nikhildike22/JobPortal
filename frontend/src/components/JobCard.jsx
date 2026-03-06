import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaMapMarkerAlt, FaBriefcase, FaMoneyBillWave, FaBuilding, FaGlobe, FaArrowRight, FaStar } from 'react-icons/fa';

export default function JobCard({ job }) {
  const navigate = useNavigate();
  
  return (
    <div 
      className="bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer border border-gray-100 group"
      onClick={() => navigate(`/job/${job._id}`)}
    >
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
              {job.title}
            </h3>
            {job.isApplied && (
              <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                ✓ Applied
              </span>
            )}
            {job.skillMatchCount > 0 && (
              <span className="inline-block mt-2 ml-2 px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full">
                <FaStar className="inline mr-1" /> {job.skillMatchCount} skill match
              </span>
            )}
          </div>
          <span className="inline-block px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs font-semibold rounded-full">
            {job.jobType}
          </span>
        </div>
        
        <div className="flex items-center text-gray-600 mb-4">
          <div className="p-2 bg-indigo-100 rounded-lg mr-3">
            <FaBuilding className="h-4 w-4 text-indigo-600" />
          </div>
          <span className="text-sm font-medium">{job.company?.companyCName || 'Company Name'}</span>
        </div>
        
        {job.company?.website && (
          <a 
            href={job.company.website} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center mb-4"
            onClick={(e) => e.stopPropagation()}
          >
            <FaGlobe className="mr-1" /> {job.company.website}
          </a>
        )}
        
        <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-4">
          <div className="flex items-center bg-gray-100 px-3 py-1.5 rounded-lg">
            <FaMapMarkerAlt className="mr-1.5 text-gray-400" />
            <span>{job.location}</span>
          </div>
          <div className="flex items-center bg-gray-100 px-3 py-1.5 rounded-lg">
            <FaBriefcase className="mr-1.5 text-gray-400" />
            <span>{job.experienceLevel}</span>
          </div>
          <div className="flex items-center bg-green-100 px-3 py-1.5 rounded-lg">
            <FaMoneyBillWave className="mr-1.5 text-green-600" />
            <span className="text-green-700 font-medium">{job.salary}</span>
          </div>
        </div>
        
        <p className="text-gray-500 text-sm mb-4 line-clamp-2">
          {job.description?.substring(0, 100)}...
        </p>
        
        {job.skills && job.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {job.skills.slice(0, 4).map((skill, idx) => (
              <span key={idx} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                +{job.skills.length - 4}
              </span>
            )}
          </div>
        )}
        
        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
          <span className="text-xs text-gray-400 font-medium">{job.category}</span>
          <button className="flex items-center text-indigo-600 hover:text-indigo-800 text-sm font-semibold group-hover:translate-x-1 transition-transform">
            View Details <FaArrowRight className="ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
}
