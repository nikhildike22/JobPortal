const JobSeeker = require('../models/JobSeeker');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register job seeker
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, resume } = req.body;
    let jobSeeker = await JobSeeker.findOne({ email });
    if (jobSeeker) {
      return res.status(400).json({ message: 'Job seeker already exists' });
    }
    jobSeeker = new JobSeeker({ name, email, password, phone, resume });
    await jobSeeker.save();
    const token = jwt.sign({ id: jobSeeker._id, role: 'jobseeker' }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.status(201).json({ message: 'Job seeker registered', token, jobSeeker: { id: jobSeeker._id, name: jobSeeker.name, email: jobSeeker.email } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login job seeker
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const jobSeeker = await JobSeeker.findOne({ email });
    if (!jobSeeker) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const isMatch = await bcrypt.compare(password, jobSeeker.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: jobSeeker._id, role: 'jobseeker' }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.json({ message: 'Login successful', token, jobSeeker: { id: jobSeeker._id, name: jobSeeker.name, email: jobSeeker.email } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
