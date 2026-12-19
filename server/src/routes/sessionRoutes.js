const express = require('express');
const router = express.Router();
const {
  createSession,
  getSessions,
  updateSessionStatus,
} = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getSessions);
router.post('/', createSession);
router.patch('/:id', updateSessionStatus);

module.exports = router;

