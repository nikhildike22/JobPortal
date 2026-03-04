import axios from 'axios';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const jobSeekerAPI = {
  register: (data) => axios.post(`${API_URL}/jobseekers/register`, data),
  login: (data) => axios.post(`${API_URL}/jobseekers/login`, data)
};
