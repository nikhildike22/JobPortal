import React, { useState, useEffect, useRef } from 'react';
import { useNotification } from './NotificationProvider';
import { FaBell, FaCheck, FaEnvelope, FaUserCheck, FaUserTimes, FaCalendarCheck, FaTrash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

export default function NotificationDropdown() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotification();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'accepted':
        return <FaUserCheck className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <FaUserTimes className="h-4 w-4 text-red-500" />;
      case 'interview':
        return <FaCalendarCheck className="h-4 w-4 text-blue-500" />;
      default:
        return <FaEnvelope className="h-4 w-4 text-gray-500" />;
    }
  };

  const getNotificationMessage = (notification) => {
    switch (notification.type) {
      case 'accepted':
        return `Your application for ${notification.jobTitle} has been accepted!`;
      case 'rejected':
        return `Your application for ${notification.jobTitle} was not selected.`;
      case 'interview':
        return `Interview scheduled for ${notification.jobTitle}`;
      default:
        return notification.message;
    }
  };

  const handleNotificationClick = (notification) => {
    markAsRead(notification._id);
    if (notification.jobId) {
      navigate(`/job/${notification.jobId}`);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl text-indigo-600 hover:bg-indigo-50 transition-all duration-200"
      >
        <FaBell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center bg-red-500 text-white text-xs font-bold rounded-full animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-fade-in">
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-500">
            <h3 className="text-white font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-white/80 hover:text-white text-xs flex items-center gap-1"
              >
                <FaCheck className="h-3 w-3" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto scrollbar-thin">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-500">
                <FaBell className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No notifications yet</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`px-4 py-3 border-b border-gray-100 cursor-pointer transition-colors ${
                    notification.isRead 
                      ? 'bg-white' 
                      : 'bg-indigo-50'
                  } hover:bg-gray-50`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-full bg-gray-100">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {getNotificationMessage(notification)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(notification.createdAt).toLocaleDateString()} at {new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    {!notification.isRead && (
                      <div className="h-2 w-2 bg-indigo-500 rounded-full flex-shrink-0 mt-2"></div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
