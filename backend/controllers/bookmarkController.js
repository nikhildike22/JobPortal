const Bookmark = require('../models/Bookmark');
const Job = require('../models/Job');
const User = require('../models/User');
const { sendBookmarkConfirmation } = require('../services/emailService');

// Add bookmark
exports.addBookmark = async (req, res) => {
  try {
    const { jobId } = req.params;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if already bookmarked
    const existingBookmark = await Bookmark.findOne({
      user: req.user.id,
      job: jobId
    });

    if (existingBookmark) {
      return res.status(400).json({ message: 'Job already bookmarked' });
    }

    const bookmark = new Bookmark({
      user: req.user.id,
      job: jobId
    });

    await bookmark.save();

    // Update user's savedJobs
    await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { savedJobs: jobId } },
      { new: true }
    );

    // Send email notification
    const user = await User.findById(req.user.id);
    const jobTitle = job.title;
    sendBookmarkConfirmation(user.email, user.name, jobTitle);

    res.status(201).json({
      message: 'Job bookmarked successfully',
      bookmark
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Remove bookmark
exports.removeBookmark = async (req, res) => {
  try {
    const { jobId } = req.params;

    const bookmark = await Bookmark.findOneAndDelete({
      user: req.user.id,
      job: jobId
    });

    if (!bookmark) {
      return res.status(404).json({ message: 'Bookmark not found' });
    }

    // Update user's savedJobs
    await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { savedJobs: jobId } },
      { new: true }
    );

    res.json({ message: 'Bookmark removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user bookmarks
exports.getUserBookmarks = async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user.id })
      .populate({
        path: 'job',
        populate: {
          path: 'company',
          select: 'companyCName website location'
        }
      })
      .sort({ createdAt: -1 });

    res.json(bookmarks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Check if job is bookmarked
exports.isJobBookmarked = async (req, res) => {
  try {
    const { jobId } = req.params;

    const bookmark = await Bookmark.findOne({
      user: req.user.id,
      job: jobId
    });

    res.json({ isBookmarked: !!bookmark });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = exports;
