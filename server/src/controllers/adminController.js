const User = require('../models/User');
const ExchangeRequest = require('../models/ExchangeRequest');
const Session = require('../models/Session');
const Review = require('../models/Review');
const Report = require('../models/Report');

const getAdminStats = async (_req, res, next) => {
  try {
    const [
      totalUsers,
      suspendedUsers,
      totalExchanges,
      activeExchanges,
      completedSessions,
      totalReviews,
      pendingReports,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'suspended' }),
      ExchangeRequest.countDocuments(),
      ExchangeRequest.countDocuments({ status: 'accepted' }),
      Session.countDocuments({ status: 'completed' }),
      Review.countDocuments(),
      Report.countDocuments({ status: 'pending' }),
    ]);

    res.json({
      stats: {
        totalUsers,
        suspendedUsers,
        totalExchanges,
        activeExchanges,
        completedSessions,
        totalReviews,
        pendingReports,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { q = '', status = '', role = '' } = req.query;
    const filter = {};
    if (q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }
    if (status) filter.status = status;
    if (role) filter.role = role;

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ users });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { status, role } = req.body;
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (String(user._id) === String(req.user._id) && status === 'suspended') {
      return res.status(400).json({ message: 'You cannot suspend your own admin account.' });
    }

    if (status && ['active', 'suspended'].includes(status)) {
      user.status = status;
    }
    if (role && ['user', 'admin'].includes(role)) {
      user.role = role;
    }

    await user.save({ validateBeforeSave: false });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ message: 'User deleted.' });
  } catch (err) {
    next(err);
  }
};

const getReports = async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const filter = status ? { status } : {};

    const reports = await Report.find(filter)
      .populate('reporter', 'name email avatar')
      .populate('reportedUser', 'name email avatar status')
      .populate('resolvedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ reports });
  } catch (err) {
    next(err);
  }
};

const updateReport = async (req, res, next) => {
  try {
    const { status, adminNotes, suspendUser, deleteReportedReview } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    if (status && ['pending', 'reviewed', 'resolved', 'dismissed'].includes(status)) {
      report.status = status;
    }
    if (adminNotes !== undefined) {
      report.adminNotes = adminNotes.trim();
    }
    if (['resolved', 'dismissed'].includes(report.status)) {
      report.resolvedBy = req.user._id;
    }

    if (suspendUser) {
      await User.findByIdAndUpdate(report.reportedUser, { status: 'suspended' });
    }
    if (deleteReportedReview && report.targetType === 'review') {
      await Review.findOneAndDelete({ _id: report.targetId });
    }

    await report.save();

    const populated = await report.populate([
      { path: 'reporter', select: 'name email avatar' },
      { path: 'reportedUser', select: 'name email avatar status' },
      { path: 'resolvedBy', select: 'name' },
    ]);

    res.json({ report: populated });
  } catch (err) {
    next(err);
  }
};

const getRecentReviews = async (_req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('reviewer', 'name avatar email')
      .populate('reviewee', 'name avatar email')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAdminStats,
  getAllUsers,
  updateUser,
  deleteUser,
  getReports,
  updateReport,
  getRecentReviews,
};

