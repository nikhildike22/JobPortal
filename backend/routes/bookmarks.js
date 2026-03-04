const express = require('express');
const router = express.Router();
const bookmarkController = require('../controllers/bookmarkController');
const auth = require('../middleware/auth');

// Add bookmark
router.post('/:jobId', auth, bookmarkController.addBookmark);

// Remove bookmark
router.delete('/:jobId', auth, bookmarkController.removeBookmark);

// Get user bookmarks
router.get('/', auth, bookmarkController.getUserBookmarks);

// Check if job is bookmarked
router.get('/:jobId/check', auth, bookmarkController.isJobBookmarked);

module.exports = router;
