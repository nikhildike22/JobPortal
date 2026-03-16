import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Job, Application, AuthResponse, Interviewer, Notification } from '../types';
import { Platform } from 'react-native';

// Storage keys - MUST match AuthContext
const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'auth_user',
  IS_INTERVIEWER: 'auth_is_interviewer',
};

const getApiUrl = (): string => {
  if (__DEV__) {
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:5000/api';
    }
    return 'http://localhost:5000/api';
  }
  return 'https://your-production-api.com/api';
};

const API_URL = getApiUrl();

const isDevelopment = __DEV__;

class ApiService {
  private api: AxiosInstance;
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
        console.log('Token from storage:', token ? 'exists' : 'none');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        console.log('📤 API Request:', config.method?.toUpperCase(), config.url, 'Auth:', token ? 'Yes' : 'No');
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.api.interceptors.response.use(
      (response) => {
        if (isDevelopment) {
          console.log('📥 API Response:', response.status, response.config.url);
        }
        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise((resolve) => {
              this.refreshSubscribers.push((token: string) => {
                if (originalRequest.headers) {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                }
                resolve(this.api(originalRequest));
              });
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const newToken = await this.refreshToken();
            this.isRefreshing = false;
            this.refreshSubscribers.forEach(callback => callback(newToken));
            this.refreshSubscribers = [];

            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            return this.api(originalRequest);
          } catch (refreshError) {
            this.isRefreshing = false;
            this.refreshSubscribers = [];
            await this.handleUnauthorized();
            return Promise.reject(refreshError);
          }
        }

        return this.handleError(error);
      }
    );
  }

  private async refreshToken(): Promise<string> {
    const refreshToken = await AsyncStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
    const { token } = response.data;
    await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
    return token;
  }

  private async handleUnauthorized(): Promise<void> {
    await AsyncStorage.multiRemove([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER, STORAGE_KEYS.IS_INTERVIEWER]);
  }

  private handleError(error: AxiosError): Promise<never> {
    if (isDevelopment) {
      console.error('❌ API Error:', error.message, error.code);
    }

    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('Request timeout. Please check your connection.');
      }
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        throw new Error('Unable to connect to server. Please check your internet connection.');
      }
      throw new Error('Network error. Please check if the server is running.');
    }

    const status = error.response.status;
    const data = error.response.data as { message?: string };
    const message = data?.message || this.getDefaultErrorMessage(status);

    if (status === 401) {
      throw new Error('Session expired. Please login again.');
    }
    if (status === 403) {
      throw new Error('You do not have permission to perform this action.');
    }
    if (status === 404) {
      throw new Error('Resource not found.');
    }
    if (status === 422) {
      throw new Error(message || 'Validation error. Please check your input.');
    }
    if (status >= 500) {
      throw new Error('Server error. Please try again later.');
    }

    throw new Error(message);
  }

  private getDefaultErrorMessage(status: number): string {
    const messages: Record<number, string> = {
      400: 'Bad request. Please check your input.',
      401: 'Authentication failed. Please login.',
      403: 'Access denied.',
      404: 'Resource not found.',
      409: 'Conflict. This resource already exists.',
      422: 'Validation error.',
      500: 'Server error. Please try again later.',
      502: 'Bad gateway.',
      503: 'Service unavailable.',
    };
    return messages[status] || `Error: ${status}`;
  }

  private async handleResponse<T>(promise: Promise<{ data: T }>): Promise<T> {
    try {
      const response = await promise;
      console.log('API Response:', response);
      return response.data;
    } catch (error) {
      console.error('API Error:', error);
      if (axios.isAxiosError(error)) {
        this.handleError(error);
      }
      throw error;
    }
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.handleResponse(
      this.api.post<AuthResponse>('/auth/login', { email, password })
    );
    return response;
  }

  async register(data: { name: string; email: string; password: string; userType: string; phone?: string }): Promise<AuthResponse> {
    const response = await this.handleResponse(
      this.api.post<AuthResponse>('/auth/register', data)
    );
    return response;
  }

  async getUserProfileById(userId: string): Promise<User> {
    return this.handleResponse(this.api.get<User>(`/auth/user/${userId}`));
  }

  async getUserProfile(): Promise<User> {
    return this.handleResponse(this.api.get<User>('/auth/profile'));
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    return this.handleResponse(this.api.put<User>('/auth/profile', data));
  }

  async uploadResume(formData: FormData): Promise<{ message: string; user: User }> {
    return this.handleResponse(
      this.api.post('/auth/upload-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    );
  }

  async changePassword(currentPassword: string, newPassword: string, confirmPassword: string): Promise<{ message: string }> {
    return this.handleResponse(
      this.api.put('/auth/change-password', { currentPassword, newPassword, confirmPassword })
    );
  }

  async getJobs(filters?: { location?: string; jobType?: string; skills?: string; salaryMin?: string; salaryMax?: string; experienceLevel?: string }): Promise<Job[]> {
    return this.handleResponse(this.api.get<Job[]>('/jobs', { params: filters }));
  }

  async getJobById(id: string): Promise<Job> {
    return this.handleResponse(this.api.get<Job>(`/jobs/${id}`, { 
      params: { _t: Date.now() } 
    }));
  }

  async getCompanyJobs(): Promise<Job[]> {
    return this.handleResponse(this.api.get<Job[]>('/jobs/company/my'));
  }

  async createJob(data: {
    title: string;
    description: string;
    requirements: string[];
    salary: string;
    location: string;
    jobType: string;
    category?: string;
    experienceLevel: string;
    skills?: string[];
    deadline?: string;
    salaryMin?: number;
    salaryMax?: number;
  }): Promise<Job> {
    return this.handleResponse(this.api.post<Job>('/jobs', data));
  }

  async updateJob(jobId: string, data: Partial<{
    title: string;
    description: string;
    requirements: string[];
    salary: string;
    location: string;
    jobType: string;
    category: string;
    experienceLevel: string;
    skills: string[];
    deadline: string;
    status: string;
  }>): Promise<Job> {
    return this.handleResponse(this.api.put<Job>(`/jobs/${jobId}`, data));
  }

  async deleteJob(jobId: string): Promise<{ message: string }> {
    console.log('deleteJob called with:', jobId);
    console.log('API URL:', API_URL);
    return this.handleResponse(this.api.delete<{ message: string }>(`/jobs/${jobId}`));
  }

  async applyForJob(jobId: string, data?: { resume?: string; coverLetter?: string; phoneNumber?: string; email?: string }): Promise<Application> {
    return this.handleResponse(this.api.post<Application>(`/applications/${jobId}/apply`, data || {}));
  }

  async getMyApplications(): Promise<Application[]> {
    return this.handleResponse(this.api.get<Application[]>('/applications/user/applications', { 
      params: { _t: Date.now() } 
    }));
  }

  async getApplicationStatus(jobId: string): Promise<{ hasApplied: boolean; applicationStatus: string | null; applicationId?: string; appliedDate?: string }> {
    return this.handleResponse(this.api.get<{ hasApplied: boolean; applicationStatus: string | null; applicationId?: string; appliedDate?: string }>(`/applications/${jobId}/status`));
  }

  async getJobApplications(jobId: string): Promise<Application[]> {
    return this.handleResponse(this.api.get<Application[]>(`/applications/job/${jobId}/applications`));
  }

  async updateApplicationStatus(applicationId: string, status: 'pending' | 'reviewing' | 'accepted' | 'rejected'): Promise<Application> {
    return this.handleResponse(this.api.put<Application>(`/applications/${applicationId}/status`, { status }));
  }

  async interviewerLogin(email: string, password: string): Promise<AuthResponse> {
    const response = await this.handleResponse(
      this.api.post<AuthResponse>('/interviewers/login', { email, password })
    );
    return response;
  }

  async interviewerRegister(data: { name: string; email: string; password: string; company?: string; expertise: string[]; experience: number; phone?: string; registeredBy?: string }): Promise<AuthResponse> {
    return this.handleResponse(this.api.post<AuthResponse>('/interviewers/register', data));
  }

  async getInterviewers(): Promise<Interviewer[]> {
    return this.handleResponse(this.api.get<Interviewer[]>('/interviewers/all'));
  }

  async getInterviewersByEmployer(employerId: string): Promise<Interviewer[]> {
    return this.handleResponse(this.api.get<Interviewer[]>(`/interviewers/by-employer/${employerId}`));
  }

  async assignInterviewer(applicationId: string, interviewerId: string): Promise<{ message: string }> {
    return this.handleResponse(
      this.api.post<{ message: string }>('/interviewers/assign', { applicationId, interviewerId })
    );
  }

  async getAssignedApplication(applicationId: string): Promise<Application> {
    return this.handleResponse(this.api.get<Application>(`/interviewers/application/${applicationId}`));
  }

  async getAllAssignedApplications(): Promise<Application[]> {
    return this.handleResponse(this.api.get<Application[]>('/interviewers/assigned'));
  }

  async makeDecision(applicationId: string, decision: 'accepted' | 'rejected'): Promise<{ message: string }> {
    return this.handleResponse(
      this.api.post<{ message: string }>('/interviewers/decision', { applicationId, decision })
    );
  }

  async deleteInterviewer(interviewerId: string): Promise<{ message: string }> {
    return this.handleResponse(this.api.delete<{ message: string }>(`/interviewers/${interviewerId}`));
  }

  async getNotifications(): Promise<{ notifications: Notification[]; unreadCount: number }> {
    return this.handleResponse(this.api.get<{ notifications: Notification[]; unreadCount: number }>('/notifications'));
  }

  async markNotificationAsRead(notificationId: string): Promise<{ message: string }> {
    return this.handleResponse(this.api.put<{ message: string }>(`/notifications/${notificationId}/read`));
  }

  async markAllNotificationsAsRead(): Promise<{ message: string }> {
    return this.handleResponse(this.api.put<{ message: string }>('/notifications/read-all'));
  }

  async deleteNotification(notificationId: string): Promise<{ message: string }> {
    return this.handleResponse(this.api.delete<{ message: string }>(`/notifications/${notificationId}`));
  }
}

export const apiService = new ApiService();
