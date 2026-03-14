const express = require('express');
const router = express.Router();
const interviewerController = require('../controllers/interviewerController');
const auth = require('../middleware/auth');

// Register interviewer (employer only)
router.post('/register', auth, interviewerController.register);
// Login interviewer
router.post('/login', interviewerController.login);
// Assign interviewer to application (employer only)
router.post('/assign', auth, interviewerController.assignToApplication);
// Interviewer views assigned application
router.get('/application/:applicationId', auth, interviewerController.getAssignedApplication);
// Get all assigned applications (interviewer only)
router.get('/assigned', auth, interviewerController.getAllAssignedApplications);
// Interviewer makes decision
router.post('/decision', auth, interviewerController.makeDecision);
// Get all interviewers (for dropdown - public)
router.get('/all', async (req, res) => {
  const Interviewer = require('../models/Interviewer');
  const interviewers = await Interviewer.find({}, 'name email _id');
  res.json(interviewers);
});
// Get interviewers by employer
router.get('/by-employer/:employerId', async (req, res) => {
  const Interviewer = require('../models/Interviewer');
  const { employerId } = req.params;
  console.log('Backend - Fetching interviewers for employer ID:', employerId);
  try {
    const interviewers = await Interviewer.find({ registeredBy: employerId }, 'name email _id phone createdAt');
    console.log('Backend - Found interviewers:', interviewers.length, interviewers.map(i => ({ id: i._id, name: i.name, registeredBy: i.registeredBy })));
    res.json(interviewers);
  } catch (error) {
    console.error('Backend - Error fetching interviewers:', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete interviewer
router.delete('/:id', auth, async (req, res) => {
  const Interviewer = require('../models/Interviewer');
  try {
    const interviewer = await Interviewer.findOneAndDelete({ _id: req.params.id, registeredBy: req.user.id });
    if (!interviewer) {
      return res.status(404).json({ message: 'Interviewer not found or unauthorized' });
    }
    res.json({ message: 'Interviewer deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
