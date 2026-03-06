import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import { ToastProvider } from './components/Toast';
import { NotificationProvider } from './components/NotificationProvider';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import AppliedJobs from './pages/AppliedJobs';
import Profile from './pages/Profile';
import EmployerDashboard from './pages/EmployerDashboard';
import Interviewers from './pages/Interviewers';
import InterviewerLogin from './pages/InterviewerLogin';
import InterviewerDashboard from './pages/InterviewerDashboard';
import JobSeekerRegister from './pages/JobSeekerRegister';

function App() {
  return (
    <ToastProvider>
      <NotificationProvider>
        <Router>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/job/:id" element={<JobDetails />} />
            <Route path="/applied-jobs" element={<AppliedJobs />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/employer-dashboard" element={<EmployerDashboard />} />
            <Route path="/interviewers" element={<Interviewers />} />
            <Route path="/interviewer-login" element={<InterviewerLogin />} />
            <Route path="/interviewer-dashboard" element={<InterviewerDashboard />} />
            <Route path="/jobseeker-register" element={<JobSeekerRegister />} />
          </Routes>
        </Router>
      </NotificationProvider>
    </ToastProvider>
  );
}

export default App;
