# Quick Start Guide - Job Portal Application

## 🚀 Get Started in 5 Minutes

### Step 1: Setup Backend

Open terminal and navigate to the backend folder:
```bash
cd backend
npm install
```

Create `.env` file and add your MongoDB URL:
```
MONGODB_URI=your_mongodb_connection_url
JWT_SECRET=your_secret_key
PORT=5000
```

Start the backend:
```bash
npm run dev
```

✅ Backend running on http://localhost:5000

### Step 2: Setup Frontend (Vite)

Open another terminal in the frontend folder:
```bash
cd frontend
npm install
npm run dev
```

✅ Frontend opens on http://localhost:3000 with **instant hot reload!**

### Step 3: Test the Application

1. **Create Account**
   - Register as Job Seeker or Employer
   - Verify email and password

2. **Job Seeker Testing**
   - Browse jobs
   - Apply for jobs
   - View applications

3. **Employer Testing**
   - Post jobs
   - Manage applications
   - Update statuses

## 📱 Features to Try

### Job Seeker Features
- Search jobs with filters
- View job details
- Apply with resume
- Track applications

### Employer Features
- Post job listings
- Review applications
- Update applicant status
- Manage all jobs

## 🔧 MongoDB Setup

Need MongoDB? Create free account at: https://www.mongodb.com/cloud/atlas

1. Create free cluster
2. Get connection string
3. Add to `.env` file

## 📚 API Documentation

All endpoints in: http://localhost:5000/api

- `/auth` - User authentication
- `/jobs` - Job management
- `/applications` - Job applications

## ⚠️ Common Issues

**Port already in use?**
```bash
# Change PORT in .env file
```

**MongoDB won't connect?**
```bash
# Check connection string in .env
# Ensure IP address is whitelisted in MongoDB Atlas
```

**Frontend won't load?**
```bash
# Clear cache: Ctrl+Shift+Delete
# Restart: npm start
```

## 🎨 Customization

### Colors
Edit color variables in CSS files:
- Primary: `#667eea`
- Secondary: `#764ba2`

### Styling
All CSS files in `frontend/src/styles/`

## 📖 Documentation

- Main Guide: [README.md](README.md)
- Backend: [backend/README.md](backend/README.md)
- Frontend: [frontend/README.md](frontend/README.md)

## 🚀 Deployment Ready

This application is ready for production deployment:
- Backend: Deploy to Heroku, Railway, Render
- Frontend: Deploy to Vercel, Netlify, GitHub Pages
- Database: MongoDB Atlas (free tier available)

## 💡 Tips

1. Use strong JWT_SECRET in production
2. Enable HTTPS for production
3. Add rate limiting to API
4. Use environment variables
5. Regular database backups

## 📞 Need Help?

Check the `README.md` files in backend and frontend folders for detailed guides.

---

**Happy Job Hunting! 🎉**
