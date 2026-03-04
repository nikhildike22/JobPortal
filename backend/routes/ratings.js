const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const auth = require('../middleware/auth');

// Add rating
router.post('/', auth, ratingController.addRating);

// Get ratings for a user
router.get('/user/:userId', ratingController.getUserRatings);

// Get ratings given by current user
router.get('/given/my', auth, ratingController.getGivenRatings);

// Update rating
router.put('/:ratingId', auth, ratingController.updateRating);

// Delete rating
router.delete('/:ratingId', auth, ratingController.deleteRating);

module.exports = router;
