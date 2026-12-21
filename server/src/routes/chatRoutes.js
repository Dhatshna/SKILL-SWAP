const express = require('express');
const router = express.Router();
const { getConversations, getMessages, sendMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const Message = require('../models/Message');

router.use(protect);
router.get('/conversations', getConversations);
router.get('/messages/:partnerId', getMessages);
router.post('/messages', sendMessage);
router.get('/unread-count', async (req, res, next) => {
  try {
    const count = await Message.countDocuments({
      recipient: req.user._id,
      readAt: null,
    });
    res.json({ unreadMessages: count });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

