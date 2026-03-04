# JobHub - New Features Implementation Guide

## Overview

This document describes all the new features added to the JobHub application, including how to use them and implementation details.

## New Features Summary

1. **Job Bookmarks/Saved Jobs**
2. **User Ratings & Reviews System**
3. **Advanced Job Filtering (Salary Range)**
4. **Resume File Upload**
5. **Email Notifications**
6. **Job Update & Delete (already existed, now enhanced)**

---

## 1. Job Bookmarks Feature

### What is it?
Users can save/bookmark jobs they're interested in for later viewing without applying immediately.

### Models & Database
- **Bookmark Model** (`models/Bookmark.js`)
  - `user`: Reference to User who bookmarked
  - `job`: Reference to Job bookmarked
  - `createdAt`: Timestamp
  - Unique constraint on (user, job) pair to prevent duplicates

- **User Model Update** (`models/User.js`)
  - Added `savedJobs`: Array of Job references

### API Endpoints

**Add Bookmark**
```
POST /api/bookmarks/:jobId
Headers: Authorization: Bearer <token>
Response: { message: 'Job bookmarked successfully', bookmark: {...} }
```

**Remove Bookmark**
```
DELETE /api/bookmarks/:jobId
Headers: Authorization: Bearer <token>
Response: { message: 'Bookmark removed successfully' }
```

**Get User Bookmarks**
```
GET /api/bookmarks
Headers: Authorization: Bearer <token>
Response: [{ bookmark objects with populated job details }]
```

**Check if Job is Bookmarked**
```
GET /api/bookmarks/:jobId/check
Headers: Authorization: Bearer <token>
Response: { isBookmarked: true/false }
```

### Email Notification
- When a user bookmarks a job, an email confirmation is sent

### Frontend Implementation Tips
```javascript
// Example: Bookmark a job
const bookmarkJob = async (jobId) => {
  const response = await fetch(`/api/bookmarks/${jobId}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
};

// Example: Get all bookmarks
const getBookmarks = async () => {
  const response = await fetch('/api/bookmarks', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
};
```

---

## 2. User Ratings & Reviews System

### What is it?
Both job seekers and employers can rate and review each other (1-5 stars) after interactions.

### Models & Database
- **Rating Model** (`models/Rating.js`)
  - `reviewer`: User who gave the rating
  - `reviewedUser`: User being rated
  - `rating`: 1-5 stars (required)
  - `review`: Text review (optional)
  - `category`: 'company' or 'jobseeker'
  - `application`: Reference to related application (optional)
  - `job`: Reference to related job (optional)
  - `createdAt`: Timestamp

- **User Model Update** (`models/User.js`)
  - Added `averageRating`: Calculated from all ratings received
  - Added `totalRatings`: Count of ratings received

### API Endpoints

**Add Rating**
```
POST /api/ratings
Headers: Authorization: Bearer <token>
Body: {
  reviewedUserId: "user_id",
  rating: 4,
  review: "Great company to work with",
  category: "company",
  applicationId: "app_id" (optional),
  jobId: "job_id" (optional)
}
Response: { message: 'Rating added successfully', rating: {...} }
```

**Get Ratings for a User**
```
GET /api/ratings/user/:userId
Response: {
  ratings: [...],
  averageRating: 4.5,
  totalRatings: 10
}
```

**Get Ratings Given by Current User**
```
GET /api/ratings/given/my
Headers: Authorization: Bearer <token>
Response: [{ rating objects }]
```

**Update Rating**
```
PUT /api/ratings/:ratingId
Headers: Authorization: Bearer <token>
Body: {
  rating: 5,
  review: "Updated review"
}
Response: { message: 'Rating updated successfully', rating: {...} }
```

**Delete Rating**
```
DELETE /api/ratings/:ratingId
Headers: Authorization: Bearer <token>
Response: { message: 'Rating deleted successfully' }
```

### Automatic Calculations
- Average rating is automatically calculated when ratings are added/updated/deleted
- Total rating count is maintained

### Email Notification
- When a user receives a rating, they get an email notification

---

## 3. Advanced Job Filtering (Salary Range)

### What is it?
Users can filter jobs by minimum and maximum salary range.

### Database Changes
- **Job Model Update** (`models/Job.js`)
  - Added `salaryMin`: Minimum salary number
  - Added `salaryMax`: Maximum salary number
  - Original `salary`: Kept as string for display

### API Usage

**Get Jobs with Salary Filtering**
```
GET /api/jobs?salaryMin=50000&salaryMax=100000&location=NYC&jobType=Full-time

Query Parameters:
- location: Job location (regex search)
- jobType: Full-time/Part-time/Contract/Freelance
- category: Job category (regex search)
- experienceLevel: Entry/Mid/Senior
- salaryMin: Minimum salary (INT)
- salaryMax: Maximum salary (INT)
```

### Example Requests

```bash
# Get jobs between 50k-100k
curl "http://localhost:5000/api/jobs?salaryMin=50000&salaryMax=100000"

# Get senior full-time jobs between 80k-120k
curl "http://localhost:5000/api/jobs?salaryMin=80000&salaryMax=120000&experienceLevel=Senior&jobType=Full-time"
```

### Frontend Implementation Tips
```javascript
const filterJobs = async (filters) => {
  const params = new URLSearchParams();
  if (filters.salaryMin) params.append('salaryMin', filters.salaryMin);
  if (filters.salaryMax) params.append('salaryMax', filters.salaryMax);
  if (filters.location) params.append('location', filters.location);
  
  const response = await fetch(`/api/jobs?${params.toString()}`);
};
```

---

## 4. Resume File Upload

### What is it?
Job seekers can upload their resume as a PDF or Word document.

### File Management
- **Storage**: Files stored in `uploads/resumes/` directory
- **File Types**: PDF, DOC, DOCX only
- **Size Limit**: 5MB maximum
- **Auto-naming**: Files automatically renamed with timestamp

### Configuration

**Multer Config** (`config/multer.js`)
- Configures file upload handling
- Validates MIME types
- Enforces size limits
- Creates uploads directory if it doesn't exist

### API Endpoints

**Upload Resume**
```
POST /api/auth/upload-resume
Content-Type: multipart/form-data
Headers: Authorization: Bearer <token>
Body: FormData with 'resume' file

Response: {
  message: 'Resume uploaded successfully',
  user: {
    id: "...",
    resume: "resume-filename.pdf",
    resumeUrl: "/uploads/resumes/resume-filename.pdf",
    resumeUploadDate: "2024-01-15T10:30:00Z",
    ...otherUserData
  }
}
```

### Frontend Implementation Tips

```javascript
// Example: Upload resume using FormData
const uploadResume = async (file, token) => {
  const formData = new FormData();
  formData.append('resume', file);
  
  const response = await fetch('/api/auth/upload-resume', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  
  return response.json();
};

// Example: In React
const handleResumeUpload = async (event) => {
  const file = event.target.files[0];
  if (file) {
    const result = await uploadResume(file, token);
    console.log('Resume uploaded:', result.user.resumeUrl);
  }
};
```

### User Model Changes (`models/User.js`)
- `resume`: Filename of the uploaded resume
- `resumeUrl`: URL path to access the resume
- `resumeUploadDate`: When the resume was uploaded

---

## 5. Email Notifications

### What is it?
Automated email notifications for various user actions.

### Setup Requirements

1. **Install Dependencies**
   ```bash
   npm install nodemailer
   ```

2. **Environment Variables** (add to `.env`)
   ```
   EMAIL_SERVICE=gmail
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_app_specific_password
   ```

### For Gmail
1. Enable 2-Factor Authentication on your Gmail account
2. Create an App Password:
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Windows Computer"
   - Google will generate a 16-character password
   - Use this password in EMAIL_PASSWORD

### Email Types

**1. Application Notification to Employer**
- Triggers: When someone applies for a job
- Recipient: Job posting employer
- Content: Applicant name, email, job title

**2. Application Status Update to Job Seeker**
- Triggers: When application status changes
- Recipient: Job applicant
- Content: Application status update (applied, reviewing, accepted, rejected)
- Status Messages:
  - applied: "Your application has been received"
  - reviewing: "Your application is under review"
  - accepted: "Congratulations! Your application has been accepted"
  - rejected: "Thank you for your interest. Your application was not accepted"

**3. Bookmark Confirmation**
- Triggers: When user bookmarks a job
- Recipient: Job seeker
- Content: Job title confirmation

**4. Rating Notification**
- Triggers: When user receives a rating/review
- Recipient: Rated user
- Content: Rating, review text, rater name

### Email Service (`services/emailService.js`)

The email service exports these functions:
```javascript
{
  sendApplicationNotification(applicantName, applicantEmail, jobTitle, companyEmail)
  sendApplicationStatusUpdate(applicantEmail, applicantName, jobTitle, status)
  sendBookmarkConfirmation(userEmail, userName, jobTitle)
  sendNewJobNotification(userEmail, userName, jobTitle, companyName, location)
  sendRatingNotification(userEmail, userName, rating, review, raterName)
}
```

### Testing Emails Locally

Use a test email service like Mailtrap:
```
EMAIL_SERVICE=gmail
EMAIL_USER=your_mailtrap_inbox_email
EMAIL_PASSWORD=your_mailtrap_password
```

---

## 6. Job Update & Delete Features (Enhanced)

### What is it?
Employers can now fully manage their job listings - create, update, and delete.

### Update Job Endpoint

**Update Job**
```
PUT /api/jobs/:jobId
Headers: Authorization: Bearer <token>
Body: {
  title?: "New Title",
  description?: "New description",
  requirements?: [...],
  salary?: "50k-80k",
  salaryMin?: 50000,
  salaryMax?: 80000,
  location?: "New York",
  jobType?: "Full-time",
  category?: "Tech",
  experienceLevel?: "Senior",
  status?: "active"
}
Response: { message: 'Job updated successfully', job: {...} }
```

### Delete Job Endpoint

**Delete Job**
```
DELETE /api/jobs/:jobId
Headers: Authorization: Bearer <token>
Response: { message: 'Job deleted successfully' }
```

### Authorization
- Only the employer who posted the job can update/delete it
- Returns 403 Forbidden if unauthorized

---

## Installation & Setup

### 1. Backend Setup

```bash
cd backend

# Install dependencies (including new packages)
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
# - MONGODB_URI
# - JWT_SECRET
# - EMAIL_SERVICE
# - EMAIL_USER
# - EMAIL_PASSWORD
# - PORT (optional, defaults to 5000)

# Start development server
npm run dev
```

### 2. Database Migration

If you're updating an existing database:

```javascript
// Manually update documents or use migration script
// Add salaryMin/salaryMax to existing jobs
// Add savedJobs array to existing users
// Create indexes for bookmarks unique constraint
```

### 3. Upload Directory

The application will automatically create `uploads/resumes/` directory on first file upload. Make sure your server has write permissions.

---

## Testing

### Using cURL

```bash
# Test job filtering with salary range
curl "http://localhost:5000/api/jobs?salaryMin=50000&salaryMax=100000" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Test bookmark creation
curl -X POST "http://localhost:5000/api/bookmarks/JOB_ID" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Test rating creation
curl -X POST "http://localhost:5000/api/ratings" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reviewedUserId": "USER_ID",
    "rating": 4,
    "review": "Great experience",
    "category": "company"
  }'

# Test resume upload
curl -X POST "http://localhost:5000/api/auth/upload-resume" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "resume=@/path/to/resume.pdf"
```

### Using Postman

1. Create a new collection
2. Set up environment variables for token, userId, jobId
3. Create requests for each endpoint
4. Test with various filters and parameters

---

## Frontend Integration Checklist

- [ ] Add bookmark button to job cards
- [ ] Create bookmarks page to show saved jobs
- [ ] Add rating modal/form to application detail view
- [ ] Display ratings on user profile pages
- [ ] Add salary range filter to job search form
- [ ] Create resume upload component in profile settings
- [ ] Display email notification preferences in settings
- [ ] Show resume URL in applicant view (for employers)
- [ ] Add average rating display on employer profiles
- [ ] Create manage jobs page with update/delete options

---

## Troubleshooting

### Email Not Sending
1. Check EMAIL_SERVICE, EMAIL_USER, EMAIL_PASSWORD in .env
2. Verify Gmail App Password (not regular password)
3. Check firewall/network settings
4. Enable "Less secure app access" (if not using App Password)

### File Upload Errors
1. Check MIME type (application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document)
2. Verify file size < 5MB
3. Check folder permissions for `uploads/` directory
4. Clear browser cache if it's a 413 error

### Bookmark Unique Constraint Error
1. Database already has duplicate bookmarks
2. Drop and recreate the collection, or
3. Manually remove duplicates before adding index

### Rating Calculation Issues
1. Ensure all ratings are between 1-5
2. Check that only valid ratings are counted
3. Recalculate average ratings manually if needed

---

## Architecture Overview

### Models Relationship

```
User
├── savedJobs (Bookmark references)
├── averageRating (calculated)
├── totalRatings (calculated)
├── resumeUrl (file path)
└── reviews (Rating references where user is reviewedUser)

Job
├── company (User reference)
├── salaryMin/salaryMax
└── applications (Application references)

Bookmark
├── user (User reference)
└── job (Job reference)

Rating
├── reviewer (User reference)
├── reviewedUser (User reference)
├── application (Application reference, optional)
└── job (Job reference, optional)

Application
├── job (Job reference)
├── applicant (User reference)
├── status (tracking)
└── resume (text)
```

---

## Performance Considerations

1. **Bookmarks**: Use pagination for users with many bookmarks
2. **Ratings**: Index on `reviewedUser` field for faster queries
3. **File Uploads**: Consider using cloud storage (AWS S3, Azure Blob) for production
4. **Email Notifications**: Use job queues for async processing at scale

---

## Security Notes

1. **File Upload**: Only PDF and Word documents allowed
2. **Authorization**: All protected routes verify JWT token and ownership
3. **Email**: Passwords not transmitted, App Passwords used for Gmail
4. **Database**: Unique constraints prevent duplicate bookmarks
5. **Validation**: Input validation on all endpoints

---

## Future Enhancements

- Cloud storage for resumes (AWS S3, Azure Blob Storage)
- Email template system with HTML formatting
- Notification preferences/settings per user
- Rating moderation system
- Bulk job uploads
- Interview scheduling integration
- Analytics dashboard

---

For more information, see the main README.md file.
