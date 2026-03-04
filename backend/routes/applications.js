const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const auth = require('../middleware/auth');

// Apply for job (Job Seeker)
router.post('/:jobId/apply', auth, applicationController.applyJob);

// Get user applications (Job Seeker)
router.get('/user/applications', auth, applicationController.getUserApplications);

// Get job applications (Employer)
router.get('/job/:jobId/applications', auth, applicationController.getJobApplications);

// Update application status (Employer)
router.put('/:applicationId/status', auth, applicationController.updateApplicationStatus);

module.exports = router;
