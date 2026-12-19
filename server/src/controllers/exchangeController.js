const ExchangeRequest = require('../models/ExchangeRequest');
const User = require('../models/User');

const createRequest = async (req, res, next) => {
  try {
    const { recipientId, offeredSkill, requestedSkill, message } = req.body;

    if (!recipientId || !offeredSkill || !requestedSkill) {
      return res.status(400).json({
        message: 'Recipient, offered skill, and requested skill are required.',
      });
    }

    if (String(recipientId) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot send an exchange request to yourself.' });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient || recipient.status !== 'active') {
      return res.status(404).json({ message: 'Recipient user not found.' });
    }

    const duplicate = await ExchangeRequest.findOne({
      $or: [
        { sender: req.user._id, recipient: recipientId },
        { sender: recipientId, recipient: req.user._id },
      ],
      status: { $in: ['pending', 'accepted'] },
    });

    if (duplicate) {
      return res.status(409).json({
        message:
          duplicate.status === 'accepted'
            ? 'You already have an active skill exchange with this user.'
            : 'There is already a pending exchange request between you two.',
      });
    }

    const exchange = await ExchangeRequest.create({
      sender: req.user._id,
      recipient: recipientId,
      offeredSkill: offeredSkill.trim(),
      requestedSkill: requestedSkill.trim(),
      message: message ? message.trim() : '',
    });

    const populated = await exchange.populate([
      { path: 'sender', select: 'name avatar headline averageRating reviewCount' },
      { path: 'recipient', select: 'name avatar headline averageRating reviewCount' },
    ]);

    // Real-time notification via Socket.IO if available
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${recipientId}`).emit('exchange:new', populated);
    }

    res.status(201).json({ exchange: populated });
  } catch (err) {
    next(err);
  }
};

const getRequests = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const exchanges = await ExchangeRequest.find({
      $or: [{ sender: userId }, { recipient: userId }],
    })
      .populate('sender', 'name avatar headline location averageRating reviewCount skillsToTeach')
      .populate('recipient', 'name avatar headline location averageRating reviewCount skillsToTeach')
      .sort({ updatedAt: -1 });

    res.json({ exchanges });
  } catch (err) {
    next(err);
  }
};

const respondToRequest = async (req, res, next) => {
  try {
    const { action } = req.body; // 'accept' | 'reject' | 'cancel' | 'complete'
    const exchange = await ExchangeRequest.findById(req.params.id);

    if (!exchange) {
      return res.status(404).json({ message: 'Exchange request not found.' });
    }

    const userId = String(req.user._id);
    const isSender = String(exchange.sender) === userId;
    const isRecipient = String(exchange.recipient) === userId;

    if (!isSender && !isRecipient) {
      return res.status(403).json({ message: 'You are not authorized to update this exchange.' });
    }

    if (action === 'accept' || action === 'reject') {
      if (!isRecipient) {
        return res.status(403).json({ message: 'Only the recipient can accept or reject this request.' });
      }
      if (exchange.status !== 'pending') {
        return res.status(400).json({ message: 'This request is no longer pending.' });
      }
      exchange.status = action === 'accept' ? 'accepted' : 'rejected';
      exchange.respondedAt = new Date();
    } else if (action === 'cancel') {
      if (!isSender && exchange.status === 'pending') {
        return res.status(403).json({ message: 'Only the sender can cancel a pending request.' });
      }
      if (!['pending', 'accepted'].includes(exchange.status)) {
        return res.status(400).json({ message: 'Cannot cancel this exchange.' });
      }
      exchange.status = 'cancelled';
      exchange.respondedAt = new Date();
    } else if (action === 'complete') {
      if (exchange.status !== 'accepted') {
        return res.status(400).json({ message: 'Only accepted exchanges can be marked completed.' });
      }
      exchange.status = 'completed';
      exchange.completedAt = new Date();
      if (!exchange.completedBy.some((id) => String(id) === userId)) {
        exchange.completedBy.push(req.user._id);
      }
      await Promise.all([
        User.findByIdAndUpdate(exchange.sender, { $inc: { completedExchanges: 1 } }),
        User.findByIdAndUpdate(exchange.recipient, { $inc: { completedExchanges: 1 } }),
      ]);
    } else {
      return res.status(400).json({ message: 'Invalid action.' });
    }

    await exchange.save();

    const populated = await exchange.populate([
      { path: 'sender', select: 'name avatar headline averageRating reviewCount' },
      { path: 'recipient', select: 'name avatar headline averageRating reviewCount' },
    ]);

    const otherUserId = isSender ? exchange.recipient._id : exchange.sender._id;
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${otherUserId}`).emit('exchange:updated', populated);
    }

    res.json({ exchange: populated });
  } catch (err) {
    next(err);
  }
};

const getAcceptedPartners = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const exchanges = await ExchangeRequest.find({
      $or: [{ sender: userId }, { recipient: userId }],
      status: { $in: ['accepted', 'completed'] },
    })
      .populate('sender', 'name avatar headline skillsToTeach skillsToLearn')
      .populate('recipient', 'name avatar headline skillsToTeach skillsToLearn')
      .sort({ updatedAt: -1 });

    const seen = new Set();
    const partners = [];
    for (const ex of exchanges) {
      const isSender = String(ex.sender._id) === String(userId);
      const partner = isSender ? ex.recipient : ex.sender;
      if (!seen.has(String(partner._id))) {
        seen.add(String(partner._id));
        partners.push({
          exchangeId: ex._id,
          exchangeStatus: ex.status,
          offeredSkill: isSender ? ex.offeredSkill : ex.requestedSkill,
          requestedSkill: isSender ? ex.requestedSkill : ex.offeredSkill,
          partner,
        });
      }
    }

    res.json({ partners });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createRequest,
  getRequests,
  respondToRequest,
  getAcceptedPartners,
};

