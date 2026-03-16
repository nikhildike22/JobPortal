const Job = require('../models/Job');
const Application = require('../models/Application');

// Create Job (Employer only)
exports.createJob = async (req, res) => {
  try {
    const { title, description, requirements, salary, location, jobType, category, experienceLevel, deadline, salaryMin, salaryMax, skills } = req.body;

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
      deadline,
      skills
    });

    await job.save();

    res.status(201).json({
      message: 'Job posted successfully',
      job
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get All Jobs with Advanced Filtering
exports.getAllJobs = async (req, res) => {
  try {
    const { location, jobType, category, salaryMin, salaryMax, experienceLevel, skills: skillFilter } = req.query;
    
    let filter = { status: 'active' };
    
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (jobType) filter.jobType = jobType;
    if (category) filter.category = { $regex: category, $options: 'i' };
    if (experienceLevel) filter.experienceLevel = experienceLevel;
    
    if (skillFilter) {
      const skillList = skillFilter.split(',').map(s => s.trim().toLowerCase()).filter(s => s);
      if (skillList.length > 0) {
        filter.$or = skillList.map(skill => ({
          skills: { $regex: skill, $options: 'i' }
        }));
      }
    }
    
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

    let jobsWithStatus = jobs;
    if (req.user) {
      const User = require('../models/User');
      const user = await User.findById(req.user.id);
      
      jobsWithStatus = await Promise.all(
        jobs.map(async (job) => {
          const application = await Application.findOne({
            job: job._id,
            applicant: req.user.id
          });
          
          let skillMatchCount = 0;
          let requirementMatchCount = 0;
          
          if (user && user.skills && job.skills) {
            const userSkillsLower = user.skills.map(s => s.toLowerCase());
            
            skillMatchCount = job.skills.filter(skill => 
              userSkillsLower.some(userSkill => 
                userSkill.includes(skill.toLowerCase()) || skill.toLowerCase().includes(userSkill)
              )
            ).length;
          }
          
          if (user && user.skills && job.requirements) {
            const userSkillsLower = user.skills.map(s => s.toLowerCase());
            
            requirementMatchCount = job.requirements.filter(req => 
              userSkillsLower.some(userSkill => 
                userSkill.includes(req.toLowerCase()) || req.toLowerCase().includes(userSkill)
              )
            ).length;
          }
          
          const totalMatchCount = skillMatchCount + requirementMatchCount;
          
          return {
            ...job.toObject(),
            isApplied: !!application,
            applicationStatus: application ? application.status : null,
            skillMatchCount: totalMatchCount,
            skillOnlyMatchCount: skillMatchCount,
            requirementMatchCount: requirementMatchCount
          };
        })
      );
      
      if (req.query.sortBySkill === 'true' && user && user.skills) {
        jobsWithStatus.sort((a, b) => b.skillMatchCount - a.skillMatchCount);
      }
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
      console.log('getJobById - Checking application for user:', req.user.id);
      const application = await Application.findOne({
        job: job._id,
        applicant: req.user.id
      });
      console.log('getJobById - Application found:', application ? 'yes' : 'no');
      if (application) {
        console.log('getJobById - Application status:', application.status);
      }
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

    const { title, description, requirements, salary, location, jobType, category, experienceLevel, status, skills } = req.body;

    if (title) job.title = title;
    if (description) job.description = description;
    if (requirements) job.requirements = requirements;
    if (salary) job.salary = salary;
    if (location) job.location = location;
    if (jobType) job.jobType = jobType;
    if (category) job.category = category;
    if (experienceLevel) job.experienceLevel = experienceLevel;
    if (status) job.status = status;
    if (skills) job.skills = skills;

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
    console.log('Delete job called - params:', req.params, 'user:', req.user);
    
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    console.log('Job found:', job._id, 'company:', job.company, 'user.id:', req.user.id);

    if (job.company.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    // Delete all applications for this job first
    const Application = require('../models/Application');
    await Application.deleteMany({ job: req.params.id });

    // Then delete the job
    await Job.findByIdAndDelete(req.params.id);

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: error.message });
  }
};
