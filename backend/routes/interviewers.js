const express = require('express');
const router = express.Router();
const interviewerController = require('../controllers/interviewerController');
const auth = require('../middleware/auth');

// Register interviewer
router.post('/register', interviewerController.register);
// Login interviewer
router.post('/login', interviewerController.login);
// Assign interviewer to application (employer only)
router.post('/assign', auth, interviewerController.assignToApplication);
// Interviewer views assigned application
router.get('/application/:applicationId', auth, interviewerController.getAssignedApplication);
// Interviewer makes decision
router.post('/decision', auth, interviewerController.makeDecision);
// Get all interviewers (for dropdown)
router.get('/all', auth, async (req, res) => {
  const Interviewer = require('../models/Interviewer');
  const interviewers = await Interviewer.find({}, 'name email _id');
  res.json(interviewers);
});

module.exports = router;
