import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaCheckCircle, FaUsers, FaGlobeAmericas, FaBriefcase, FaArrowRight } from 'react-icons/fa';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
              Find Your Dream Job
            </h1>
            <p className="text-xl md:text-2xl text-indigo-100 mb-8 max-w-2xl mx-auto">
              Discover thousands of job listings from top companies worldwide
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button 
                onClick={() => navigate('/jobs')} 
                className="bg-white text-indigo-600 hover:bg-gray-100 px-8 py-4 text-lg shadow-xl rounded-lg"
              >
                <FaSearch className="mr-2 inline" /> Search Jobs
              </button>
              <button 
                onClick={() => navigate('/register')} 
                className="bg-indigo-800/80 text-white hover:bg-indigo-900 px-8 py-4 text-lg border-2 border-white/20 rounded-lg"
              >
                Get Started <FaArrowRight className="ml-2 inline" />
              </button>
              <button 
                onClick={() => navigate('/interviewer-login')} 
                className="bg-green-600/80 text-white hover:bg-green-700 px-8 py-4 text-lg border-2 border-white/20 rounded-lg"
              >
                Interviewer Login
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Choose JobHub?</h2>
            <p className="text-lg text-gray-600">Everything you need to find your perfect job</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-8 bg-gray-50 rounded-2xl hover:shadow-2xl transition-all duration-300 group">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl mb-6 group-hover:scale-110 transition-transform">
                <FaCheckCircle className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Easy to Use</h3>
              <p className="text-gray-600">Simple and intuitive interface for job searching</p>
            </div>
            <div className="text-center p-8 bg-gray-50 rounded-2xl hover:shadow-2xl transition-all duration-300 group">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl mb-6 group-hover:scale-110 transition-transform">
                <FaUsers className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Top Companies</h3>
              <p className="text-gray-600">Job opportunities from leading companies worldwide</p>
            </div>
            <div className="text-center p-8 bg-gray-50 rounded-2xl hover:shadow-2xl transition-all duration-300 group">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl mb-6 group-hover:scale-110 transition-transform">
                <FaGlobeAmericas className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Global Opportunities</h3>
              <p className="text-gray-600">Find jobs in your preferred location</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Find Your Next Job?</h2>
          <p className="text-xl text-indigo-100 mb-8">Browse thousands of job listings and apply today</p>
          <button 
            onClick={() => navigate('/jobs')}
            className="bg-white text-indigo-600 hover:bg-gray-100 px-10 py-4 text-lg shadow-2xl rounded-lg"
          >
            <FaBriefcase className="mr-2 inline" /> Explore Jobs
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">© 2024 JobHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
