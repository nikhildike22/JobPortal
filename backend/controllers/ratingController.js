const Rating = require('../models/Rating');
const User = require('../models/User');
const { sendRatingNotification } = require('../services/emailService');

// Add rating
exports.addRating = async (req, res) => {
  try {
    const { reviewedUserId, rating, review, category, applicationId, jobId } = req.body;

    // Validate rating
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Check if user exists
    const reviewedUser = await User.findById(reviewedUserId);
    if (!reviewedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already rated
    const existingRating = await Rating.findOne({
      reviewer: req.user.id,
      reviewedUser: reviewedUserId,
      application: applicationId || null
    });

    if (existingRating) {
      return res.status(400).json({ message: 'You have already rated this user' });
    }

    const newRating = new Rating({
      reviewer: req.user.id,
      reviewedUser: reviewedUserId,
      rating,
      review,
      category,
      application: applicationId,
      job: jobId
    });

    await newRating.save();

    // Update reviewed user's average rating
    const allRatings = await Rating.find({ reviewedUser: reviewedUserId });
    const averageRating = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;

    await User.findByIdAndUpdate(
      reviewedUserId,
      {
        averageRating: Math.round(averageRating * 10) / 10,
        totalRatings: allRatings.length
      },
      { new: true }
    );

    // Send email notification
    const rater = await User.findById(req.user.id);
    sendRatingNotification(
      reviewedUser.email,
      reviewedUser.name,
      rating,
      review,
      rater.name
    );

    res.status(201).json({
      message: 'Rating added successfully',
      rating: newRating
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user ratings
exports.getUserRatings = async (req, res) => {
  try {
    const { userId } = req.params;

    const ratings = await Rating.find({ reviewedUser: userId })
      .populate('reviewer', 'name email companyCName')
      .sort({ createdAt: -1 });

    const user = await User.findById(userId).select('averageRating totalRatings');

    res.json({
      ratings,
      averageRating: user.averageRating,
      totalRatings: user.totalRatings
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get ratings given by user
exports.getGivenRatings = async (req, res) => {
  try {
    const ratings = await Rating.find({ reviewer: req.user.id })
      .populate('reviewedUser', 'name email companyCName')
      .sort({ createdAt: -1 });

    res.json(ratings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update rating
exports.updateRating = async (req, res) => {
  try {
    const { ratingId } = req.params;
    const { rating, review } = req.body;

    let ratingDoc = await Rating.findById(ratingId);
    
    if (!ratingDoc) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    if (ratingDoc.reviewer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this rating' });
    }

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    if (rating) ratingDoc.rating = rating;
    if (review) ratingDoc.review = review;

    await ratingDoc.save();

    // Update average rating
    const allRatings = await Rating.find({ reviewedUser: ratingDoc.reviewedUser });
    const averageRating = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;

    await User.findByIdAndUpdate(
      ratingDoc.reviewedUser,
      {
        averageRating: Math.round(averageRating * 10) / 10,
        totalRatings: allRatings.length
      },
      { new: true }
    );

    res.json({
      message: 'Rating updated successfully',
      rating: ratingDoc
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete rating
exports.deleteRating = async (req, res) => {
  try {
    const { ratingId } = req.params;

    const rating = await Rating.findById(ratingId);
    
    if (!rating) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    if (rating.reviewer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this rating' });
    }

    await Rating.findByIdAndDelete(ratingId);

    // Update average rating
    const allRatings = await Rating.find({ reviewedUser: rating.reviewedUser });
    
    if (allRatings.length > 0) {
      const averageRating = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;
      await User.findByIdAndUpdate(
        rating.reviewedUser,
        {
          averageRating: Math.round(averageRating * 10) / 10,
          totalRatings: allRatings.length
        },
        { new: true }
      );
    } else {
      await User.findByIdAndUpdate(
        rating.reviewedUser,
        { averageRating: 0, totalRatings: 0 },
        { new: true }
      );
    }

    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = exports;
