const Interviewer = require('../models/Interviewer');
const Application = require('../models/Application');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register interviewer
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    let interviewer = await Interviewer.findOne({ email });
    if (interviewer) {
      return res.status(400).json({ message: 'Interviewer already exists' });
    }
    interviewer = new Interviewer({ name, email, password, phone });
    await interviewer.save();
    const token = jwt.sign({ id: interviewer._id, role: 'interviewer' }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.status(201).json({ message: 'Interviewer registered', token, interviewer: { id: interviewer._id, name: interviewer.name, email: interviewer.email } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login interviewer
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const interviewer = await Interviewer.findOne({ email });
    if (!interviewer) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const isMatch = await bcrypt.compare(password, interviewer.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: interviewer._id, role: 'interviewer' }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.json({ message: 'Login successful', token, interviewer: { id: interviewer._id, name: interviewer.name, email: interviewer.email } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Assign interviewer to application (by employer)
exports.assignToApplication = async (req, res) => {
  try {
    const { applicationId, interviewerId } = req.body;
    const application = await Application.findById(applicationId);
    if (!application) return res.status(404).json({ message: 'Application not found' });
    application.interviewer = interviewerId;
    application.interviewerDecision = 'pending';
    await application.save();
    await Interviewer.findByIdAndUpdate(interviewerId, { $addToSet: { assignedApplications: application._id } });
    res.json({ message: 'Interviewer assigned to application' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get assigned application details (interviewer only)
exports.getAssignedApplication = async (req, res) => {
  try {
    const interviewerId = req.user.id;
    const applicationId = req.params.applicationId;
    const application = await Application.findOne({ _id: applicationId, interviewer: interviewerId }).populate('applicant job');
    if (!application) return res.status(404).json({ message: 'No access or application not found' });
    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Interviewer decision (accept/reject)
exports.makeDecision = async (req, res) => {
  try {
    const interviewerId = req.user.id;
    const { applicationId, decision } = req.body;
    if (!['accepted', 'rejected'].includes(decision)) return res.status(400).json({ message: 'Invalid decision' });
    const application = await Application.findOne({ _id: applicationId, interviewer: interviewerId });
    if (!application) return res.status(404).json({ message: 'No access or application not found' });
    application.interviewerDecision = decision;
    application.status = decision;
    await application.save();
    res.json({ message: `Application ${decision} by interviewer` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
