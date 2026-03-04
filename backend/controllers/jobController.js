const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');
const { sendNewJobNotification } = require('../services/emailService');

// Create Job (Employer only)
exports.createJob = async (req, res) => {
  try {
    const { title, description, requirements, salary, location, jobType, category, experienceLevel, deadline, salaryMin, salaryMax } = req.body;

    const job = new Job({
      title,
      company: req.user.id,
      description,
      requirements,
      salary,
      salaryMin,
      salaryMax,
      location,
      jobType,
      category,
      experienceLevel,
      deadline
    });

    await job.save();

    res.status(201).json({
      message: 'Job posted successfully',
      job
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Jobs with Advanced Filtering
exports.getAllJobs = async (req, res) => {
  try {
    const { location, jobType, category, salaryMin, salaryMax, experienceLevel } = req.query;
    
    let filter = { status: 'active' };
    
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (jobType) filter.jobType = jobType;
    if (category) filter.category = { $regex: category, $options: 'i' };
    if (experienceLevel) filter.experienceLevel = experienceLevel;
    
    // Advanced salary filtering
    if (salaryMin || salaryMax) {
      filter.$or = [];
      
      if (salaryMin && salaryMax) {
        filter.$or.push({
          salaryMin: { $gte: parseInt(salaryMin) },
          salaryMax: { $lte: parseInt(salaryMax) }
        });
        filter.$or.push({
          salaryMin: { $lte: parseInt(salaryMax) },
          salaryMax: { $gte: parseInt(salaryMin) }
        });
      } else if (salaryMin) {
        filter.$or.push({
          salaryMax: { $gte: parseInt(salaryMin) }
        });
      } else if (salaryMax) {
        filter.$or.push({
          salaryMin: { $lte: parseInt(salaryMax) }
        });
      }
    }

    const jobs = await Job.find(filter)
      .populate('company', 'companyCName companyDescription website location')
      .sort({ postedDate: -1 });

    // Check if user has applied for each job
    let jobsWithStatus = jobs;
    if (req.user) {
      jobsWithStatus = await Promise.all(
        jobs.map(async (job) => {
          const application = await Application.findOne({
            job: job._id,
            applicant: req.user.id
          });
          return {
            ...job.toObject(),
            isApplied: !!application,
            applicationStatus: application ? application.status : null
          };
        })
      );
    }

    res.json(jobsWithStatus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Job
exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('company', 'companyCName companyDescription website location')
      .populate('applications');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user has applied for this job
    let jobResponse = job.toObject();
    if (req.user) {
      const application = await Application.findOne({
        job: job._id,
        applicant: req.user.id
      });
      jobResponse.isApplied = !!application;
      jobResponse.applicationStatus = application ? application.status : null;
    } else {
      jobResponse.isApplied = false;
      jobResponse.applicationStatus = null;
    }

    res.json(jobResponse);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Jobs Posted by Company
exports.getCompanyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ company: req.user.id })
      .populate('applications');

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Job
exports.updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.company.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    const { title, description, requirements, salary, location, jobType, category, experienceLevel, status } = req.body;

    if (title) job.title = title;
    if (description) job.description = description;
    if (requirements) job.requirements = requirements;
    if (salary) job.salary = salary;
    if (location) job.location = location;
    if (jobType) job.jobType = jobType;
    if (category) job.category = category;
    if (experienceLevel) job.experienceLevel = experienceLevel;
    if (status) job.status = status;

    await job.save();

    res.json({
      message: 'Job updated successfully',
      job
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Job
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.company.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await Job.findByIdAndDelete(req.params.id);

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
