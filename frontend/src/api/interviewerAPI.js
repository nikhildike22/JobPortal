import axios from 'axios';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const interviewerAPI = {
  login: (data) => axios.post(`${API_URL}/interviewers/login`, data),
  register: (data) => axios.post(`${API_URL}/interviewers/register`, data),
  assignToApplication: (applicationId, interviewerId, token) =>
    axios.post(`${API_URL}/interviewers/assign`, { applicationId, interviewerId }, { headers: { Authorization: `Bearer ${token}` } }),
  getAssignedApplication: (applicationId, token) =>
    axios.get(`${API_URL}/interviewers/application/${applicationId}`, { headers: { Authorization: `Bearer ${token}` } }),
  makeDecision: (applicationId, decision, token) =>
    axios.post(`${API_URL}/interviewers/decision`, { applicationId, decision }, { headers: { Authorization: `Bearer ${token}` } }),
  getAllInterviewers: (token) =>
    axios.get(`${API_URL}/interviewers/all`, { headers: { Authorization: `Bearer ${token}` } })
};
