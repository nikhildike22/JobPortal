export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  userType: 'jobSeeker' | 'employer';
  resume?: string;
  resumeUrl?: string;
  resumeUploadDate?: string;
  skills?: string[];
  experience?: string;
  location?: string;
  companyCName?: string;
  companyDescription?: string;
  website?: string;
  averageRating?: number;
  totalRatings?: number;
  savedJobs?: string[];
  createdAt?: string;
  __v?: number;
}

export interface Job {
  _id: string;
  title: string;
  company: string | CompanyInfo;
  location: string;
  description: string;
  requirements: string[];
  salary?: string;
  salaryMin?: number;
  salaryMax?: number;
  jobType: JobType;
  category?: string;
  experienceLevel?: string;
  skills?: string[];
  status?: JobStatus;
  postedDate?: string;
  postedBy?: string;
  createdAt?: string;
  applications?: Application[] | string[];
  isApplied?: boolean;
  applicationStatus?: ApplicationStatus | null;
  skillMatchCount?: number;
  skillOnlyMatchCount?: number;
  requirementMatchCount?: number;
  deadline?: string;
}

export interface CompanyInfo {
  _id: string;
  companyCName?: string;
  companyDescription?: string;
  website?: string;
  location?: string;
  email?: string;
  name?: string;
}

export interface Application {
  _id: string;
  job: string | Job;
  applicant: string | User;
  status: ApplicationStatus;
  resume?: string;
  resumeUrl?: string;
  coverLetter?: string;
  phoneNumber?: string;
  email?: string;
  appliedDate?: string;
  appliedAt?: string;
  interviewer?: string;
  interviewerDecision?: 'pending' | 'accepted' | 'rejected';
}

export interface Interviewer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  expertise?: string[];
  experience?: number;
  bio?: string;
  assignedApplications?: string[];
  registeredBy?: string;
  createdAt?: string;
}

export interface AuthResponse {
  message?: string;
  token: string;
  user?: User;
  interviewer?: Interviewer;
}

export interface ApiError {
  message: string;
  status?: number;
}

export interface Notification {
  _id: string;
  user: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead?: boolean;
  read?: boolean;
  jobId?: string;
  jobTitle?: string;
  createdAt: string;
}

export type JobType = 'Full-time' | 'Part-time' | 'Contract' | 'Freelance' | 'Internship';
export type JobStatus = 'active' | 'closed' | 'draft';
export type ApplicationStatus = 'pending' | 'reviewing' | 'accepted' | 'rejected' | 'applied';
export type NotificationType = 'application' | 'accepted' | 'rejected' | 'interviewer_assigned' | 'job_update';

export interface JobFilters {
  location?: string;
  jobType?: string;
  skills?: string;
  salaryMin?: string;
  salaryMax?: string;
  experienceLevel?: string;
  category?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
