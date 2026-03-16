const Interviewer = require('../models/Interviewer');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendInterviewerAssignedNotification, sendApplicationStatusUpdate } = require('../services/emailService');

// Register interviewer
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, registeredBy } = req.body;
    console.log('Registering interviewer:', { name, email, registeredBy: registeredBy || req.user?.id });
    
    let interviewer = await Interviewer.findOne({ email });
    if (interviewer) {
      return res.status(400).json({ message: 'Interviewer already exists' });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    interviewer = new Interviewer({ 
      name, 
      email, 
      password: hashedPassword, 
      phone,
      registeredBy: registeredBy || req.user?.id
    });
    await interviewer.save();
    console.log('Interviewer registered successfully:', interviewer._id);
    res.status(201).json({ message: 'Interviewer registered', interviewer: { id: interviewer._id, name: interviewer.name, email: interviewer.email } });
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
    const application = await Application.findById(applicationId)
      .populate('applicant')
      .populate({
        path: 'job',
        populate: { path: 'company', select: 'companyCName' }
      });
    
    if (!application) return res.status(404).json({ message: 'Application not found' });
    
    const interviewer = await Interviewer.findById(interviewerId);
    if (!interviewer) return res.status(404).json({ message: 'Interviewer not found' });
    
    application.interviewer = interviewerId;
    application.interviewerDecision = 'pending';
    application.status = 'reviewing';
    await application.save();
    await Interviewer.findByIdAndUpdate(interviewerId, { $addToSet: { assignedApplications: application._id } });
    
    // Create notification for applicant
    const notification = new Notification({
      user: application.applicant._id,
      type: 'interviewer_assigned',
      title: 'Interviewer Assigned',
      message: `An interviewer (${interviewer.name}) has been assigned to review your application for ${application.job.title}.`,
      jobId: application.job._id,
      jobTitle: application.job.title
    });
    await notification.save();
    
    // Send notification to applicant
    if (application.applicant && application.applicant.email) {
      sendInterviewerAssignedNotification(
        application.applicant.email,
        application.applicant.name,
        application.job.title,
        interviewer.name
      );
    }
    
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

// Get all assigned applications (interviewer only)
exports.getAllAssignedApplications = async (req, res) => {
  try {
    const interviewerId = req.user.id;
    const applications = await Application.find({ interviewer: interviewerId })
      .populate('applicant', 'name email phone skills experience location resume resumeUrl')
      .populate({
        path: 'job',
        populate: {
          path: 'company',
          select: 'companyCName website location'
        }
      })
      .sort({ appliedDate: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Interviewer decision (accept/reject)
exports.makeDecision = async (req, res) => {
  console.log('=== makeDecision called ===');
  try {
    const interviewerId = req.user.id;
    console.log('Interviewer ID:', interviewerId);
    const { applicationId, decision } = req.body;
    console.log('Request - applicationId:', applicationId, 'decision:', decision);
    
    if (!applicationId || !decision) {
      return res.status(400).json({ message: 'Missing applicationId or decision' });
    }
    
    if (!['accepted', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Invalid decision' });
    }
    
    // Find application first
    const application = await Application.findById(applicationId);
    
    if (!application) {
      console.log('Application not found:', applicationId);
      return res.status(404).json({ message: 'Application not found' });
    }
    
    console.log('Found application - current status:', application.status);
    console.log('Application interviewer:', application.interviewer);
    
    // Update status directly
    application.status = decision;
    application.interviewerDecision = decision;
    await application.save();
    
    console.log('After save - new status:', application.status);
    
    // Create notification for applicant
    try {
      const notification = new Notification({
        user: application.applicant,
        title: decision === 'accepted' ? 'Congratulations! You are Selected' : 'Application Update',
        message: decision === 'accepted' 
          ? 'Your application has been selected!'
          : 'Your application has been reviewed. Unfortunately, you were not selected.',
        type: decision === 'accepted' ? 'accepted' : 'rejected',
        relatedId: application._id
      });
      await notification.save();
      console.log('Notification created:', notification._id);
    } catch (notifyError) {
      console.error('Failed to create notification:', notifyError.message);
    }
    
    // Return success
    res.json({ message: `Application ${decision}`, status: application.status });
  } catch (error) {
    console.error('Error in makeDecision:', error.message);
    res.status(500).json({ message: error.message });
  }
};
