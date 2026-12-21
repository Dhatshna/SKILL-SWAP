const express = require('express');
const router = express.Router();
const {
  createRequest,
  getRequests,
  respondToRequest,
  getAcceptedPartners,
} = require('../controllers/exchangeController');
const { protect } = require('../middleware/auth');
const ExchangeRequest = require('../models/ExchangeRequest');

router.use(protect);
router.get('/', getRequests);
router.get('/partners', getAcceptedPartners);
router.get('/pending-count', async (req, res, next) => {
  try {
    const count = await ExchangeRequest.countDocuments({
      recipient: req.user._id,
      status: 'pending',
    });
    res.json({ pendingIncoming: count });
  } catch (err) {
    next(err);
  }
});
router.post('/', createRequest);
router.patch('/:id/respond', respondToRequest);

module.exports = router;
