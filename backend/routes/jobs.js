const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const auth = require('../middleware/auth');
const { optionalAuth } = require('../middleware/auth');

// Protected routes (Employer) - specific routes first
router.get('/company/my', auth, jobController.getCompanyJobs);

// Public routes
router.get('/', optionalAuth, jobController.getAllJobs);
router.get('/:id', optionalAuth, jobController.getJob);

// Protected routes (Employer) - create, update, delete
router.post('/', auth, jobController.createJob);
router.put('/:id', auth, jobController.updateJob);
router.delete('/:id', auth, jobController.deleteJob);

module.exports = router;
