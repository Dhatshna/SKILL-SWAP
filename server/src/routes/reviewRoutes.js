const express = require('express');
const router = express.Router();
const { createReview, getUserReviews, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.get('/user/:userId', getUserReviews);
router.post('/', protect, createReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;

