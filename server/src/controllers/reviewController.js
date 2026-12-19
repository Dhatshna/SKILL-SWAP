const Review = require('../models/Review');
const User = require('../models/User');

const createReview = async (req, res, next) => {
  try {
    const { revieweeId, exchangeId, skillExchanged, rating, comment } = req.body;

    if (!revieweeId || !skillExchanged || !rating || !comment) {
      return res.status(400).json({
        message: 'Partner, skill exchanged, rating, and comment are required.',
      });
    }

    if (String(revieweeId) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot review yourself.' });
    }

    const reviewee = await User.findById(revieweeId);
    if (!reviewee) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const duplicateFilter = {
      reviewer: req.user._id,
      reviewee: revieweeId,
      exchange: exchangeId || null,
    };
    const existing = await Review.findOne(duplicateFilter);
    if (existing) {
      return res.status(409).json({
        message: 'You have already submitted a review for this learning partner/exchange.',
      });
    }

    const review = await Review.create({
      reviewer: req.user._id,
      reviewee: revieweeId,
      exchange: exchangeId || null,
      skillExchanged: skillExchanged.trim(),
      rating: Number(rating),
      comment: comment.trim(),
    });

    const populated = await review.populate([
      { path: 'reviewer', select: 'name avatar headline' },
      { path: 'reviewee', select: 'name avatar headline averageRating reviewCount' },
    ]);

    res.status(201).json({ review: populated });
  } catch (err) {
    next(err);
  }
};

const getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name avatar headline')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    if (String(review.reviewer) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this review.' });
    }

    await Review.findOneAndDelete({ _id: review._id });
    res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { createReview, getUserReviews, deleteReview };

