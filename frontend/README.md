# Frontend Setup Guide

## Installation

1. Install dependencies:
```bash
npm install
```

## Configuration

The frontend is configured to connect to the backend API at:
```
http://localhost:5000/api
```

If your backend is running on a different URL, update `.env` file:
```
REACT_APP_API_URL=http://your-api-url/api
```

## Running the Application

### Development Mode (Vite)
```bash
npm run dev
```

This opens the app in your browser at `http://localhost:3000` with **instant hot reload**!

### Production Build
```bash
npm run build
```

Creates optimized build in `dist/` folder

### Preview Production Build
```bash
npm run preview
```

## Project Structure

```
src/
├── pages/                 # Page components
│   ├── Home.js           # Home page
│   ├── Login.js          # Login page
│   ├── Register.js       # Registration page
│   ├── Jobs.js           # Jobs listing page
│   ├── JobDetails.js     # Single job details
│   ├── AppliedJobs.js    # User's applications
│   └── EmployerDashboard.js  # Employer dashboard
├── components/           # Reusable components
│   ├── Navbar.js         # Navigation bar
│   └── JobCard.js        # Job card component
├── styles/              # CSS files
├── api.js              # API service/axios config
├── App.js              # Main app component
└── index.js            # React entry point
```

## Features

### User Types

#### Job Seeker
1. Register and login
2. Browse all available jobs
3. Filter jobs by location, type, and category
4. View detailed job information
5. Apply for jobs
6. Track application status

#### Employer
1. Register and login
2. Post new job listings
3. Edit/delete job postings
4. View all applications for each job
5. Update application status
6. Contact applicants

## How to Use

### As a Job Seeker

1. **Register**: Click "Register" → Select "Job Seeker" → Fill form → Submit
2. **Search**: Go to "Jobs" page
3. **Filter**: Use location, job type, and category filters
4. **Apply**: Click on a job → Fill application form → Submit
5. **Track**: Go to "My Applications" to see status

### As an Employer

1. **Register**: Click "Register" → Select "Employer" → Fill form → Submit
2. **Post Job**: Go to Dashboard → Click "Post New Job"
3. **Fill Form**: 
   - Job title
   - Description
   - Requirements (comma-separated)
   - Salary range
   - Location
   - Job type
   - Experience level
4. **Manage**: 
   - Click on posted job to see applications
   - Update application status
   - View applicant details

## API Integration

The app communicates with backend through `api.js`:

```javascript
// Authentication
authAPI.register(userData)
authAPI.login(credentials)
authAPI.getProfile(token)
authAPI.updateProfile(data, token)

// Jobs
jobAPI.getAllJobs(filters)
jobAPI.getJob(id)
jobAPI.createJob(data, token)
jobAPI.updateJob(id, data, token)
jobAPI.deleteJob(id, token)

// Applications
applicationAPI.applyJob(jobId, data, token)
applicationAPI.getUserApplications(token)
applicationAPI.getJobApplications(jobId, token)
applicationAPI.updateApplicationStatus(id, status, token)
```

## Authentication

- User credentials stored in localStorage
- Token automatically included in API requests
- Auto-logout if token expires
- Protected routes redirect to login if not authenticated

## Styling

The app uses custom CSS with:
- **Gradient background**: Purple gradient theme
- **Responsive design**: Mobile-friendly layouts
- **Icons**: React Icons library
- **Cards and modals**: Clean, modern UI components

### Color Scheme
- Primary: #667eea (Purple)
- Secondary: #764ba2 (Purple-dark)
- Success: #4CAF50 (Green)
- Error: #f44336 (Red)
- Background: #f5f5f5 (Light gray)

## Responsive Design

The application is fully responsive:
- Desktop (1200px+): Full layout
- Tablet (768px - 1199px): Adjusted columns
- Mobile (<768px): Single column stacked layout

## Troubleshooting

### API Connection Error
- Ensure backend server is running on port 5000
- Check `.env` file for correct API URL
- Check browser console for error messages

### Login Not Working
- Verify credentials are correct
- Check backend is responding
- Clear browser cache and try again

### Application Not Submitting
- Fill all required fields
- Check file sizes if uploading
- Check browser console for errors

### Styles Not Applied
- Clear browser cache: Ctrl+Shift+Delete
- Restart dev server: ^C and `npm start`
- Check CSS file imports

## Building for Production

```bash
# Create optimized build
npm run build

# Serve locally to test build
npm install -g serve
serve -s build
```

The build folder contains the production-ready files that can be deployed to:
- Vercel
- Netlify
- GitHub Pages
- Any static hosting service

## Environment Variables

```
REACT_APP_API_URL=http://localhost:5000/api
```

For production:
```
REACT_APP_API_URL=https://your-backend-api.com/api
```

## Performance Tips

- Use React DevTools to check component renders
- Code splitting for faster load times
- Lazy load pages with React.lazy()
- Optimize images
- Use production build for deployment

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

---

For more help, check the main README.md
