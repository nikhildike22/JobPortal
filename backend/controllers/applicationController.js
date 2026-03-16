const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const Notification = require('../models/Notification');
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
    console.log('getUserApplications - User ID:', req.user.id);
    const applications = await Application.find({ applicant: req.user.id })
      .populate({
        path: 'job',
        populate: {
          path: 'company',
          select: 'companyCName website location'
        }
      })
      .populate('interviewer', 'name email')
      .sort({ appliedDate: -1 });
    
    console.log('getUserApplications - Found applications:', applications.length);
    if (applications.length > 0) {
      console.log('getUserApplications - First application status:', applications[0].status);
    }
    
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

    // Create notification for the applicant
    const statusTitles = {
      reviewing: 'Application Under Review',
      accepted: 'Application Accepted!',
      rejected: 'Application Update',
      applied: 'Application Received'
    };

    const statusMessages = {
      reviewing: `Your application for ${application.job.title} is now under review.`,
      accepted: `Congratulations! Your application for ${application.job.title} has been accepted!`,
      rejected: `Thank you for your interest. Your application for ${application.job.title} was not selected.`,
      applied: `Your application for ${application.job.title} has been received.`
    };

    const notificationType = status === 'accepted' ? 'accepted' : status === 'rejected' ? 'rejected' : 'application';

    const notification = new Notification({
      user: application.applicant._id,
      type: notificationType,
      title: statusTitles[status] || 'Application Update',
      message: statusMessages[status] || `Your application status has been updated to ${status}.`,
      jobId: application.job._id,
      jobTitle: application.job.title
    });
    await notification.save();

    // Send email notification to job seeker
    let interviewerName = '';
    if (application.interviewer) {
      const Interviewer = require('../models/Interviewer');
      const interviewer = await Interviewer.findById(application.interviewer);
      if (interviewer) {
        interviewerName = interviewer.name;
      }
    }
    
    sendApplicationStatusUpdate(
      application.applicant.email,
      application.applicant.name,
      application.job.title,
      status,
      interviewerName
    );

    res.json({
      message: 'Application status updated',
      application
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Application Status for a specific job
exports.getApplicationStatus = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const application = await Application.findOne({
      job: jobId,
      applicant: req.user.id
    });

    if (!application) {
      return res.json({
        hasApplied: false,
        applicationStatus: null
      });
    }

    res.json({
      hasApplied: true,
      applicationStatus: application.status,
      applicationId: application._id,
      appliedDate: application.appliedDate
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
