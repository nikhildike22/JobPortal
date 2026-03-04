const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { sendApplicationNotification, sendApplicationStatusUpdate } = require('../services/emailService');

// Apply for Job
exports.applyJob = async (req, res) => {
  try {
    const { resume, coverLetter, phoneNumber, email } = req.body;
    const { jobId } = req.params;

    // Check if job exists
    const job = await Job.findById(jobId).populate('company');
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: req.user.id
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    const application = new Application({
      job: jobId,
      applicant: req.user.id,
      resume,
      coverLetter,
      phoneNumber,
      email
    });

    await application.save();

    // Add application to job
    job.applications.push(application._id);
    await job.save();

    // Send email notification to employer
    const applicant = await User.findById(req.user.id);
    sendApplicationNotification(
      applicant.name,
      applicant.email,
      job.title,
      job.company.email
    );

    res.status(201).json({
      message: 'Application submitted successfully',
      application
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get User Applications
exports.getUserApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user.id })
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

// Get Job Applications (For Employer)
exports.getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.company.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view these applications' });
    }

    const applications = await Application.find({ job: jobId })
      .populate('applicant', 'name email phone skills experience location resume resumeUrl')
      .sort({ appliedDate: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Application Status (Employer only)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    const application = await Application.findById(applicationId)
      .populate('job')
      .populate('applicant');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (application.job.company.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }

    application.status = status;
    await application.save();

    // Send email notification to job seeker
    sendApplicationStatusUpdate(
      application.applicant.email,
      application.applicant.name,
      application.job.title,
      status
    );

    res.json({
      message: 'Application status updated',
      application
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
