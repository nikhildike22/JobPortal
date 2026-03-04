# JobHub - Job Portal Application

A full-stack job portal application similar to Indeed where users can search for jobs, apply, and employers can post job listings and manage applications.

## Features

### For Job Seekers
- ✅ User registration and login
- ✅ Unlimited job search with advanced filters (location, job type, category, salary range)
- ✅ Detailed job information
- ✅ Apply for jobs with resume and cover letter
- ✅ File upload for resume (PDF/DOC)
- ✅ Track application status
- ✅ View all submitted applications
- ✅ **[NEW] Save/Bookmark jobs for later**
- ✅ **[NEW] Rate and review companies**
- ✅ **[NEW] Email notifications for application updates**

### For Employers
- ✅ Company registration and login
- ✅ Post new job listings with salary range
- ✅ View all posted jobs
- ✅ **[NEW] Update job listings**
- ✅ **[NEW] Delete job listings**
- ✅ Manage job applications
- ✅ Update application status (applied, reviewing, accepted, rejected)
- ✅ View applicant details and resumes
- ✅ **[NEW] Email notifications for new applications**
- ✅ **[NEW] Receive ratings and reviews from job seekers**

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **JWT** - Authentication
- **Bcryptjs** - Password hashing
- **Multer** - File upload handling
- **Nodemailer** - Email notifications

### Frontend
- **React** - UI library
- **Vite** - Build tool & dev server (ultra-fast! ⚡)
- **React Router** - Navigation
- **Axios** - HTTP client
- **React Icons** - Icon library
- **CSS3** - Styling

## Project Structure

```
job-portal/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema
│   │   ├── Job.js           # Job schema
│   │   └── Application.js   # Application schema
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   └── applicationController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── jobs.js
│   │   └── applications.js
│   ├── middleware/
│   │   └── auth.js          # JWT authentication
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── pages/
    │   │   ├── Home.js
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Jobs.js
    │   │   ├── JobDetails.js
    │   │   ├── AppliedJobs.js
    │   │   └── EmployerDashboard.js
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   └── JobCard.js
    │   ├── styles/
    │   │   ├── App.css
    │   │   ├── Navbar.css
    │   │   ├── Auth.css
    │   │   ├── Home.css
    │   │   ├── Jobs.css
    │   │   ├── JobCard.css
    │   │   ├── JobDetails.css
    │   │   ├── Dashboard.css
    │   │   └── index.css
    │   ├── api.js
    │   ├── App.js
    │   └── index.js
    ├── .env
    └── package.json
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB database (create at mongodb.com)

### Backend Setup

1. Navigate to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
```

4. Start the server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Update `.env` file if needed:
```
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the application with Vite (ultra-fast dev server!):
```bash
npm run dev
```

The frontend will open on `http://localhost:3000` with instant hot reload!

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)
- `POST /api/auth/upload-resume` - Upload resume file (protected)

### Jobs
- `GET /api/jobs` - Get all jobs with advanced filters (salary range, experience level, etc.)
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs` - Create job (employer only)
- `PUT /api/jobs/:id` - Update job (employer only)
- `DELETE /api/jobs/:id` - Delete job (employer only)
- `GET /api/jobs/company/my` - Get company's jobs

### Applications
- `POST /api/applications/:jobId/apply` - Apply for job
- `GET /api/applications/user/applications` - Get user's applications
- `GET /api/applications/job/:jobId/applications` - Get job applications
- `PUT /api/applications/:applicationId/status` - Update application status

### Bookmarks (NEW)
- `POST /api/bookmarks/:jobId` - Save/bookmark a job (protected)
- `DELETE /api/bookmarks/:jobId` - Remove bookmark (protected)
- `GET /api/bookmarks` - Get user's saved jobs (protected)
- `GET /api/bookmarks/:jobId/check` - Check if job is bookmarked (protected)

### Ratings & Reviews (NEW)
- `POST /api/ratings` - Add rating/review (protected)
- `GET /api/ratings/user/:userId` - Get ratings for a user
- `GET /api/ratings/given/my` - Get ratings given by current user (protected)
- `PUT /api/ratings/:ratingId` - Update rating (protected)
- `DELETE /api/ratings/:ratingId` - Delete rating (protected)

## Usage

### As a Job Seeker
1. Register as a Job Seeker
2. Browse jobs using filters
3. Click on a job to view details
4. Fill the application form and submit
5. Track your applications in "My Applications"

### As an Employer
1. Register as an Employer
2. Go to Employer Dashboard
3. Post new jobs with detailed descriptions
4. View applications for your jobs
5. Update application status as you review candidates

## Environment Variables

### Backend
```
MONGODB_URI - MongoDB connection string
JWT_SECRET - Secret key for JWT tokens
PORT - Server port (default: 5000)
NODE_ENV - Environment (development/production)
EMAIL_SERVICE - Email service provider (e.g., gmail, outlook)
EMAIL_USER - Email address for sending notifications
EMAIL_PASSWORD - Email password or app-specific password
```

### Frontend
```
REACT_APP_API_URL - Backend API URL
```

## Features Implementation

### User Authentication
- Password is hashed using bcryptjs
- JWT tokens for session management
- Token stored in localStorage

### Job Posting & Management (UPDATED)
- Employers can create, update, and delete job listings
- Jobs have detailed information including salary range (min/max)
- Advanced salary filtering
- Job status can be active or closed

### Job Application
- Job seekers can apply for multiple jobs
- Each application tracks status
- Prevents duplicate applications
- Email notifications sent to both employer and job seeker

### Search & Advanced Filters (UPDATED)
- Filter jobs by location
- Filter jobs by type (Full-time, Part-time, Contract, Freelance)
- Filter jobs by category
- Filter jobs by experience level
- **Filter jobs by salary range (minimum and maximum)**
- Real-time search results

### Job Bookmarks (NEW)
- Job seekers can save/bookmark jobs for later
- Bookmark management (view, remove)
- Check if a job is already bookmarked
- Email confirmation when job is bookmarked
- Bookmarks stored in user profile

### User Ratings & Reviews (NEW)
- Job seekers can rate companies (1-5 stars)
- Employers can rate job seekers (1-5 stars)
- Average rating displayed on user profiles
- Total rating count tracked
- Update and delete ratings
- Rating categories (company/jobseeker)

### File Upload for Resume (NEW)
- Job seekers can upload resume files (PDF/Word)
- File size limit: 5MB
- Multiple resume uploads supported
- Resume URL accessible for download/viewing
- Automatic filename generation with timestamp

### Email Notifications (NEW)
- Application submitted notification to employer
- Application status update notification to job seeker
- Bookmark confirmation email
- New job opportunity notifications
- Rating/review notification emails
- Configurable email service (Gmail, Outlook, etc.)

## Security Features

- Password hashing with bcryptjs
- JWT-based authentication
- Protected routes with auth middleware
- Input validation
- Error handling
- File upload validation (MIME type and size)

## Future Enhancements

- Interview scheduling
- Payment integration for job postings
- Job recommendations based on skills
- Company insights and analytics
- Mobile app development
- Video interview integration

## Contributing

Feel free to fork this project and submit pull requests for any improvements.

## License

MIT License - feel free to use this project for learning purposes.

## Support

For issues or questions, please create an issue in the repository.

---

**Created with ❤️ for job seekers and employers**
