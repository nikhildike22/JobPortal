import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const authAPI = {
  register: (userData) => axios.post(`${API_URL}/auth/register`, userData),
  login: (credentials) => axios.post(`${API_URL}/auth/login`, credentials),
  getProfile: (token) => axios.get(`${API_URL}/auth/profile`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getUserProfile: (userId) => axios.get(`${API_URL}/auth/user/${userId}`),
  updateProfile: (data, token) => axios.put(`${API_URL}/auth/profile`, data, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  changePassword: (data, token) => axios.put(`${API_URL}/auth/change-password`, data, {
    headers: { Authorization: `Bearer ${token}` }
  })
};

export const jobAPI = {
  getAllJobs: (filters) => axios.get(`${API_URL}/jobs`, { params: filters }),
  getJob: (id) => axios.get(`${API_URL}/jobs/${id}`),
  createJob: (data, token) => axios.post(`${API_URL}/jobs`, data, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  updateJob: (id, data, token) => axios.put(`${API_URL}/jobs/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  deleteJob: (id, token) => axios.delete(`${API_URL}/jobs/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getCompanyJobs: (token) => axios.get(`${API_URL}/jobs/company/my`, {
    headers: { Authorization: `Bearer ${token}` }
  })
};

export const applicationAPI = {
  applyJob: (jobId, data, token) => axios.post(`${API_URL}/applications/${jobId}/apply`, data, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getUserApplications: (token) => axios.get(`${API_URL}/applications/user/applications`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getJobApplications: (jobId, token) => axios.get(`${API_URL}/applications/job/${jobId}/applications`, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  updateApplicationStatus: (applicationId, status, token) => axios.put(
    `${API_URL}/applications/${applicationId}/status`,
    { status },
    { headers: { Authorization: `Bearer ${token}` } }
  )
};

export { interviewerAPI } from './api/interviewerAPI';
export { jobSeekerAPI } from './api/jobSeekerAPI';
