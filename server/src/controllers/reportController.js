const Report = require('../models/Report');

const createReport = async (req, res, next) => {
  try {
    const { targetType, targetId, reportedUserId, reason, details } = req.body;

    if (!targetType || !targetId || !reportedUserId || !reason) {
      return res.status(400).json({ message: 'Please complete all required report fields.' });
    }

    if (String(reportedUserId) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot report yourself.' });
    }

    const report = await Report.create({
      reporter: req.user._id,
      targetType,
      targetId,
      reportedUser: reportedUserId,
      reason,
      details: details ? details.trim() : '',
    });

    res.status(201).json({
      report,
      message: 'Report submitted. Our moderation team will review it shortly.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { createReport };

