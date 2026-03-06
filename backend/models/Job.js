const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  description: {
    type: String,
    required: true
  },
  requirements: [String],
  salary: {
    type: String,
    required: true
  },
  salaryMin: {
    type: Number
  },
  salaryMax: {
    type: Number
  },
  location: {
    type: String,
    required: true
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Freelance'],
    required: true
  },
  category: {
    type: String,
    // required: true
  },
  experienceLevel: {
    type: String,
    enum: ['Entry', 'Mid', 'Senior'],
    required: true
  },
  skills: [String],
  applications: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  }],
  postedDate: {
    type: Date,
    default: Date.now
  },
  deadline: Date,
  status: {
    type: String,
    enum: ['active', 'closed'],
    default: 'active'
  }
});

module.exports = mongoose.model('Job', jobSchema);
