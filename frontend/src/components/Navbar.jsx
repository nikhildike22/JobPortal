import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { FaHome, FaBriefcase, FaUser, FaSignOutAlt, FaBars, FaTimes, FaBell } from 'react-icons/fa';
import NotificationDropdown from './NotificationDropdown';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');
  const userType = localStorage.getItem('userType');
  const userName = localStorage.getItem('userName');
  const interviewerToken = localStorage.getItem('interviewerToken');
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('interviewerToken');
    localStorage.removeItem('interviewerName');
    localStorage.removeItem('interviewerId');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">J</span>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent hidden sm:block">
                JobHub
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-2">
            {token && userType !== 'employer' && (
              <NotificationDropdown />
            )}

            {!token && !interviewerToken ? (
              <>
                <Link
                  to="/jobs"
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive('/jobs') 
                      ? 'bg-indigo-100 text-indigo-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Browse Jobs
                </Link>
                <Link
                  to="/interviewer-login"
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive('/interviewer-login') 
                      ? 'bg-green-100 text-green-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Interviewer
                </Link>
                <Link
                  to="/login"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-all"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:shadow-lg transition-all"
                >
                  Get Started
                </Link>
              </>
            ) : userType === 'employer' ? (
              <>
                <Link
                  to="/employer-dashboard"
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive('/employer-dashboard') 
                      ? 'bg-indigo-100 text-indigo-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Jobs
                </Link>
                <Link
                  to="/interviewers"
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive('/interviewers') 
                      ? 'bg-green-100 text-green-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Interviewers
                </Link>
                <Link
                  to="/profile"
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive('/profile') 
                      ? 'bg-indigo-100 text-indigo-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-all"
                >
                  Sign Out
                </button>
              </>
            ) : userType === 'jobSeeker' ? (
              <>
                <Link
                  to="/jobs"
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive('/jobs') 
                      ? 'bg-indigo-100 text-indigo-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Jobs
                </Link>
                <Link
                  to="/applied-jobs"
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive('/applied-jobs') 
                      ? 'bg-indigo-100 text-indigo-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  My Applications
                </Link>
                <Link
                  to="/profile"
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive('/profile') 
                      ? 'bg-indigo-100 text-indigo-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-all"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/interviewer-dashboard"
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive('/interviewer-dashboard') 
                      ? 'bg-green-100 text-green-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-all"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            {token && userType !== 'employer' && <NotificationDropdown />}
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-xl text-gray-600 hover:bg-gray-100"
            >
              {showMenu ? <FaTimes className="h-6 w-6" /> : <FaBars className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {showMenu && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-4 py-4 space-y-2">
            {!token && !interviewerToken ? (
              <>
                <Link
                  to="/jobs"
                  onClick={() => setShowMenu(false)}
                  className="block px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100"
                >
                  Browse Jobs
                </Link>
                <Link
                  to="/interviewer-login"
                  onClick={() => setShowMenu(false)}
                  className="block px-4 py-3 rounded-xl text-green-600 font-medium"
                >
                  Interviewer Login
                </Link>
                <Link
                  to="/login"
                  onClick={() => setShowMenu(false)}
                  className="block px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setShowMenu(false)}
                  className="block px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-center font-semibold"
                >
                  Get Started
                </Link>
              </>
            ) : (
              <>
                {userType === 'employer' && (
                  <>
                    <Link
                      to="/employer-dashboard"
                      onClick={() => setShowMenu(false)}
                      className="block px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100"
                    >
                      Jobs
                    </Link>
                    <Link
                      to="/interviewers"
                      onClick={() => setShowMenu(false)}
                      className="block px-4 py-3 rounded-xl text-green-600 hover:bg-gray-100"
                    >
                      Interviewers
                    </Link>
                  </>
                )}
                {userType === 'jobSeeker' && (
                  <>
                    <Link
                      to="/jobs"
                      onClick={() => setShowMenu(false)}
                      className="block px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100"
                    >
                      Jobs
                    </Link>
                    <Link
                      to="/applied-jobs"
                      onClick={() => setShowMenu(false)}
                      className="block px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100"
                    >
                      My Applications
                    </Link>
                  </>
                )}
                <Link
                  to="/profile"
                  onClick={() => setShowMenu(false)}
                  className="block px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100"
                >
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-3 rounded-xl text-red-600 hover:bg-red-50"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
