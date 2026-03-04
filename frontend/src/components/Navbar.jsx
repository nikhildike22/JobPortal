import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/Navbar.css';
import { FaHome, FaBriefcase, FaUser, FaSignOutAlt, FaBars, FaTimes, FaCog } from 'react-icons/fa';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');
  const userType = localStorage.getItem('userType');
  const userName = localStorage.getItem('userName');
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-logo">
          <h2>JobHub</h2>
        </div>

        <button className="menu-toggle" onClick={() => setShowMenu(!showMenu)}>
          {showMenu ? <FaTimes /> : <FaBars />}
        </button>

        {token && userName && (
          <div className="user-greeting">
            <span className="user-name">Welcome, {userName}</span>
          </div>
        )}

        <div className={`nav-menu ${showMenu ? 'active' : ''}`}>
          {!token ? (
            <>
              <a href="/jobs" className={location.pathname === '/jobs' ? 'active' : ''}>
                <FaBriefcase /> Browse Jobs
              </a>
              <button className="login-btn" onClick={() => navigate('/login')}>
                Login
              </button>
              <button className="register-btn" onClick={() => navigate('/register')}>
                Register
              </button>
            </>
          ) : userType === 'employer' ? (
            <>
              <a href="/employer-dashboard" className={location.pathname === '/employer-dashboard' ? 'active' : ''}>
                <FaHome /> Dashboard
              </a>
              <a href="/profile" className={location.pathname === '/profile' ? 'active' : ''}>
                <FaCog /> Profile Settings
              </a>
              <button className="logout-btn" onClick={handleLogout}>
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <>
              <a href="/jobs" className={location.pathname === '/jobs' ? 'active' : ''}>
                <FaBriefcase /> Jobs
              </a>
              <a href="/applied-jobs" className={location.pathname === '/applied-jobs' ? 'active' : ''}>
                <FaUser /> My Applications
              </a>
              <a href="/profile" className={location.pathname === '/profile' ? 'active' : ''}>
                <FaCog /> Profile
              </a>
              <button className="logout-btn" onClick={handleLogout}>
                <FaSignOutAlt /> Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
