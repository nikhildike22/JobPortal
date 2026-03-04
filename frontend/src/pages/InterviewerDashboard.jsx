import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/Dashboard.css';

export default function InterviewerDashboard() {
  const [application, setApplication] = useState(null);
  const [error, setError] = useState('');
  const [decision, setDecision] = useState('');
  const interviewerToken = localStorage.getItem('interviewerToken');
  const interviewerId = localStorage.getItem('interviewerId');

  // For demo, fetch one assigned application (in real app, fetch all assigned)
  useEffect(() => {
    const fetchAssigned = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        // Replace with actual assigned applicationId
        const applicationId = localStorage.getItem('assignedApplicationId');
        if (!applicationId) return setError('No assigned application');
        const response = await axios.get(`${API_URL}/interviewers/application/${applicationId}`, {
          headers: { Authorization: `Bearer ${interviewerToken}` }
        });
        setApplication(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch application');
      }
    };
    fetchAssigned();
  }, [interviewerToken]);

  const handleDecision = async (decisionValue) => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const applicationId = application?._id;
      await axios.post(`${API_URL}/interviewers/decision`, {
        applicationId,
        decision: decisionValue
      }, {
        headers: { Authorization: `Bearer ${interviewerToken}` }
      });
      setDecision(decisionValue);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit decision');
    }
  };

  if (error) return <div className="error-message">{error}</div>;
  if (!application) return <div>Loading assigned application...</div>;

  return (
    <div className="applications-container">
      <h2>Assigned User Details</h2>
      <div className="application-card">
        <h3>{application.applicant?.name}</h3>
        <p>Email: {application.applicant?.email}</p>
        <p>Phone: {application.applicant?.phone}</p>
        <p>Skills: {application.applicant?.skills?.join(', ')}</p>
        <p>Experience: {application.applicant?.experience}</p>
        <p>Location: {application.applicant?.location}</p>
        <p>Resume: {application.applicant?.resumeUrl ? <a href={application.applicant.resumeUrl} target="_blank" rel="noopener noreferrer">Download</a> : 'N/A'}</p>
        <p>Cover Letter: {application.coverLetter}</p>
        <div style={{ marginTop: 20 }}>
          <button className="logout-btn" onClick={() => handleDecision('accepted')} disabled={decision === 'accepted'}>Accept</button>
          <button className="logout-btn" onClick={() => handleDecision('rejected')} disabled={decision === 'rejected'} style={{ marginLeft: 10 }}>Reject</button>
        </div>
        {decision && <p style={{ marginTop: 10 }}>Decision: <b>{decision}</b></p>}
      </div>
    </div>
  );
}
