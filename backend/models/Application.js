const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  appliedDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['applied', 'reviewing', 'rejected', 'accepted'],
    default: 'applied'
  },
  resume: String,
  coverLetter: String,
  phoneNumber: String,
  email: String,
  interviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interviewer'
  },
  interviewerDecision: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  }
});
module.exports = mongoose.model('Application', applicationSchema);
