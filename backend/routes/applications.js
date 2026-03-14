const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const auth = require('../middleware/auth');

// Get user applications (Job Seeker) - MUST be before :jobId routes
router.get('/user/applications', auth, applicationController.getUserApplications);

// Get job applications (Employer) - MUST be before :jobId routes
router.get('/job/:jobId/applications', auth, applicationController.getJobApplications);

// Get application status for a specific job (Job Seeker)
router.get('/:jobId/status', auth, applicationController.getApplicationStatus);

// Apply for job (Job Seeker)
router.post('/:jobId/apply', auth, applicationController.applyJob);

// Update application status (Employer)
router.put('/:applicationId/status', auth, applicationController.updateApplicationStatus);

module.exports = router;
