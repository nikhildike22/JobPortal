const express = require('express');
const router = express.Router();
const jobSeekerController = require('../controllers/jobSeekerController');

// Register job seeker
router.post('/register', jobSeekerController.register);
// Login job seeker
router.post('/login', jobSeekerController.login);

module.exports = router;
