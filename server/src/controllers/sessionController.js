const Session = require('../models/Session');
const User = require('../models/User');

const createSession = async (req, res, next) => {
  try {
    const {
      partnerId,
      exchangeId,
      title,
      skillTopic,
      role, // 'teaching' | 'learning'
      scheduledAt,
      durationMinutes,
      mode,
      meetingLinkOrLocation,
      notes,
    } = req.body;

    if (!partnerId || !title || !skillTopic || !scheduledAt) {
      return res.status(400).json({
        message: 'Partner, title, skill topic, and scheduled date/time are required.',
      });
    }

    const partner = await User.findById(partnerId);
    if (!partner) {
      return res.status(404).json({ message: 'Selected learning partner not found.' });
    }

    const sessionDate = new Date(scheduledAt);
    if (Number.isNaN(sessionDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date/time format.' });
    }

    const teacher = role === 'learning' ? partnerId : req.user._id;
    const learner = role === 'learning' ? req.user._id : partnerId;

    const session = await Session.create({
      exchange: exchangeId || null,
      organizer: req.user._id,
      partner: partnerId,
      title: title.trim(),
      skillTopic: skillTopic.trim(),
      teacher,
      learner,
      scheduledAt: sessionDate,
      durationMinutes: Number(durationMinutes) || 60,
      mode: mode || 'online',
      meetingLinkOrLocation: meetingLinkOrLocation ? meetingLinkOrLocation.trim() : '',
      notes: notes ? notes.trim() : '',
    });

    const populated = await session.populate([
      { path: 'organizer', select: 'name avatar headline' },
      { path: 'partner', select: 'name avatar headline' },
      { path: 'teacher', select: 'name avatar' },
      { path: 'learner', select: 'name avatar' },
    ]);

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${partnerId}`).emit('session:updated', populated);
    }

    res.status(201).json({ session: populated });
  } catch (err) {
    next(err);
  }
};

const getSessions = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const sessions = await Session.find({
      $or: [{ organizer: userId }, { partner: userId }],
    })
      .populate('organizer', 'name avatar headline')
      .populate('partner', 'name avatar headline')
      .populate('teacher', 'name avatar')
      .populate('learner', 'name avatar')
      .sort({ scheduledAt: 1 });

    res.json({ sessions });
  } catch (err) {
    next(err);
  }
};

const updateSessionStatus = async (req, res, next) => {
  try {
    const { action, scheduledAt, durationMinutes, meetingLinkOrLocation, notes } = req.body;
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found.' });
    }

    const userId = String(req.user._id);
    const isOrganizer = String(session.organizer) === userId;
    const isPartner = String(session.partner) === userId;

    if (!isOrganizer && !isPartner) {
      return res.status(403).json({ message: 'You are not authorized to manage this session.' });
    }

    if (action === 'confirm') {
      if (!isPartner) {
        return res.status(403).json({ message: 'Only the invited partner can confirm this session.' });
      }
      session.status = 'confirmed';
    } else if (action === 'decline') {
      if (!isPartner) {
        return res.status(403).json({ message: 'Only the invited partner can decline this session.' });
      }
      session.status = 'declined';
    } else if (action === 'cancel') {
      session.status = 'cancelled';
    } else if (action === 'complete') {
      if (session.status === 'completed') {
        return res.status(400).json({ message: 'Session is already marked completed.' });
      }
      session.status = 'completed';
      session.completedAt = new Date();
      const hours = Math.round((session.durationMinutes / 60) * 10) / 10;
      await Promise.all([
        User.findByIdAndUpdate(session.teacher, { $inc: { hoursTaught: hours } }),
        User.findByIdAndUpdate(session.learner, { $inc: { hoursLearned: hours } }),
      ]);
    } else if (action === 'reschedule') {
      if (scheduledAt) session.scheduledAt = new Date(scheduledAt);
      if (durationMinutes) session.durationMinutes = Number(durationMinutes);
      if (meetingLinkOrLocation !== undefined) {
        session.meetingLinkOrLocation = meetingLinkOrLocation.trim();
      }
      if (notes !== undefined) session.notes = notes.trim();
      session.status = 'pending';
    } else {
      return res.status(400).json({ message: 'Invalid session action.' });
    }

    await session.save();

    const populated = await session.populate([
      { path: 'organizer', select: 'name avatar headline' },
      { path: 'partner', select: 'name avatar headline' },
      { path: 'teacher', select: 'name avatar' },
      { path: 'learner', select: 'name avatar' },
    ]);

    const otherId = isOrganizer ? session.partner._id : session.organizer._id;
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${otherId}`).emit('session:updated', populated);
    }

    res.json({ session: populated });
  } catch (err) {
    next(err);
  }
};

module.exports = { createSession, getSessions, updateSessionStatus };

