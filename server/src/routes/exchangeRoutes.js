const express = require('express');
const router = express.Router();
const {
  createRequest,
  getRequests,
  respondToRequest,
  getAcceptedPartners,
} = require('../controllers/exchangeController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getRequests);
router.get('/partners', getAcceptedPartners);
router.post('/', createRequest);
router.patch('/:id/respond', respondToRequest);

module.exports = router;

