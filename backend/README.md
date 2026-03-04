# Backend Setup Guide

## Installation

1. Install dependencies:
```bash
npm install
```

## Configuration

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update `.env` with your values:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jobportal
JWT_SECRET=your_very_secret_key_12345
PORT=5000
NODE_ENV=development
```

## Running the Server

### Development Mode
```bash
npm run dev
```

This uses nodemon to auto-restart on file changes.

### Production Mode
```bash
npm start
```

## API Testing

You can test the API using:
- Postman (https://www.postman.com)
- Thunder Client (VS Code extension)
- Insomnia (https://insomnia.rest)

## Example Requests

### Register User
```json
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "userType": "jobSeeker",
  "phone": "1234567890"
}
```

### Login
```json
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Post a Job (Employer)
```json
POST http://localhost:5000/api/jobs
Content-Type: application/json
Authorization: Bearer {token}

{
  "title": "Senior Developer",
  "description": "Looking for an experienced developer...",
  "requirements": ["5+ years experience", "React", "Node.js"],
  "salary": "$80,000 - $120,000",
  "location": "Remote",
  "jobType": "Full-time",
  "category": "Technology",
  "experienceLevel": "Senior",
  "deadline": "2024-12-31"
}
```

### Apply for Job
```json
POST http://localhost:5000/api/applications/{jobId}/apply
Content-Type: application/json
Authorization: Bearer {token}

{
  "resume": "My experience and skills...",
  "coverLetter": "I am interested in this position...",
  "phoneNumber": "1234567890",
  "email": "applicant@example.com"
}
```

## Database Schema

### User
- name (String)
- email (String, unique)
- password (String, hashed)
- userType (jobSeeker/employer)
- phone (String)
- skills (Array)
- experience (String)
- location (String)
- companyCName (String)
- companyDescription (String)
- website (String)

### Job
- title (String)
- company (ObjectId, ref: User)
- description (String)
- requirements (Array)
- salary (String)
- location (String)
- jobType (Full-time/Part-time/Contract/Freelance)
- category (String)
- experienceLevel (Entry/Mid/Senior)
- applications (Array of ObjectId)
- postedDate (Date)
- status (active/closed)

### Application
- job (ObjectId, ref: Job)
- applicant (ObjectId, ref: User)
- appliedDate (Date)
- status (applied/reviewing/rejected/accepted)
- resume (String)
- coverLetter (String)
- phoneNumber (String)
- email (String)

## MongoDB Connection

### Local MongoDB
```
MONGODB_URI=mongodb://localhost:27017/jobportal
```

### MongoDB Atlas (Cloud)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create account and cluster
3. Get connection string
4. Update `.env` file

## Troubleshooting

### MongoDB Connection Error
- Check MongoDB is running
- Verify connection string in .env
- Check network access in MongoDB Atlas

### JWT Token Error
- Ensure JWT_SECRET is set
- Token should be in Authorization header as "Bearer {token}"

### Port Already in Use
Change PORT in .env or kill the process:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID {PID} /F

# Mac/Linux
lsof -ti:5000 | xargs kill -9
```

## Performance Tips

- Add indexes to MongoDB for frequently queried fields
- Implement pagination for large result sets
- Use caching for job listings
- Compress responses with gzip

## Security Checklist

- ✅ Use HTTPS in production
- ✅ Set strong JWT_SECRET
- ✅ Environment variables for sensitive data
- ✅ Input validation on all endpoints
- ✅ Rate limiting for API endpoints
- ✅ CORS properly configured
- ✅ Helmet.js for security headers

---

For more help, check the main README.md
