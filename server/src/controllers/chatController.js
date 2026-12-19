const Message = require('../models/Message');
const ExchangeRequest = require('../models/ExchangeRequest');
const User = require('../models/User');

const getConversations = async (req, res, next) => {
  try {
    const userId = String(req.user._id);

    // Get accepted/completed exchange partners so they always appear in chat sidebar
    const exchanges = await ExchangeRequest.find({
      $or: [{ sender: userId }, { recipient: userId }],
      status: { $in: ['accepted', 'completed'] },
    })
      .populate('sender', 'name avatar headline lastActiveAt')
      .populate('recipient', 'name avatar headline lastActiveAt');

    const partnerMap = new Map();
    for (const ex of exchanges) {
      const isSender = String(ex.sender._id) === userId;
      const partner = isSender ? ex.recipient : ex.sender;
      if (partner && !partnerMap.has(String(partner._id))) {
        partnerMap.set(String(partner._id), {
          partner,
          exchangeId: ex._id,
          skillsLabel: isSender
            ? `${ex.offeredSkill} ↔ ${ex.requestedSkill}`
            : `${ex.requestedSkill} ↔ ${ex.offeredSkill}`,
          lastMessage: null,
          unreadCount: 0,
        });
      }
    }

    // Also include anyone who already exchanged messages with this user
    const recentMessages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }],
      isDeleted: false,
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'name avatar headline lastActiveAt')
      .populate('recipient', 'name avatar headline lastActiveAt');

    for (const msg of recentMessages) {
      const isSender = String(msg.sender._id) === userId;
      const partner = isSender ? msg.recipient : msg.sender;
      if (!partner) continue;
      const pid = String(partner._id);

      if (!partnerMap.has(pid)) {
        partnerMap.set(pid, {
          partner,
          exchangeId: null,
          skillsLabel: '',
          lastMessage: msg,
          unreadCount: 0,
        });
      } else if (!partnerMap.get(pid).lastMessage) {
        partnerMap.get(pid).lastMessage = msg;
      }

      if (!isSender && !msg.readAt) {
        partnerMap.get(pid).unreadCount += 1;
      }
    }

    const conversations = Array.from(partnerMap.values()).sort((a, b) => {
      const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
      const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
      return timeB - timeA;
    });

    res.json({ conversations });
  } catch (err) {
    next(err);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const partnerId = req.params.partnerId;
    const partner = await User.findById(partnerId).select('name avatar headline lastActiveAt status');
    if (!partner) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const key = Message.buildConversationKey(req.user._id, partnerId);

    // Mark unread messages from partner as read
    await Message.updateMany(
      { conversationKey: key, recipient: req.user._id, readAt: null },
      { $set: { readAt: new Date() } }
    );

    const messages = await Message.find({ conversationKey: key, isDeleted: false })
      .sort({ createdAt: 1 })
      .limit(200)
      .populate('sender', 'name avatar')
      .populate('recipient', 'name avatar');

    res.json({ partner, messages });
  } catch (err) {
    next(err);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const { recipientId, content } = req.body;
    if (!recipientId || !content || !content.trim()) {
      return res.status(400).json({ message: 'Recipient and message content are required.' });
    }

    const key = Message.buildConversationKey(req.user._id, recipientId);
    const message = await Message.create({
      conversationKey: key,
      sender: req.user._id,
      recipient: recipientId,
      content: content.trim(),
    });

    const populated = await message.populate([
      { path: 'sender', select: 'name avatar' },
      { path: 'recipient', select: 'name avatar' },
    ]);

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${recipientId}`).emit('chat:message', populated);
      io.to(`user:${req.user._id}`).emit('chat:message', populated);
    }

    res.status(201).json({ message: populated });
  } catch (err) {
    next(err);
  }
};

module.exports = { getConversations, getMessages, sendMessage };

