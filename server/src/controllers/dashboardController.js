const ExchangeRequest = require('../models/ExchangeRequest');
const Session = require('../models/Session');
const Review = require('../models/Review');
const Message = require('../models/Message');
const User = require('../models/User');
const { computeMatch } = require('../utils/matching');

const getDashboardData = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      exchanges,
      sessions,
      receivedReviews,
      unreadMessages,
      candidates,
    ] = await Promise.all([
      ExchangeRequest.find({
        $or: [{ sender: userId }, { recipient: userId }],
      })
        .populate('sender', 'name avatar headline')
        .populate('recipient', 'name avatar headline')
        .sort({ updatedAt: -1 }),
      Session.find({
        $or: [{ organizer: userId }, { partner: userId }],
      })
        .populate('organizer', 'name avatar')
        .populate('partner', 'name avatar')
        .populate('teacher', 'name')
        .populate('learner', 'name')
        .sort({ scheduledAt: 1 }),
      Review.find({ reviewee: userId })
        .populate('reviewer', 'name avatar headline')
        .sort({ createdAt: -1 })
        .limit(5),
      Message.countDocuments({ recipient: userId, readAt: null, isDeleted: false }),
      User.find({ _id: { $ne: userId }, status: 'active' }).select('-password'),
    ]);

    const activeExchanges = exchanges.filter((e) => e.status === 'accepted').length;
    const completedExchanges = exchanges.filter((e) => e.status === 'completed').length;
    const pendingReceived = exchanges.filter(
      (e) => e.status === 'pending' && String(e.recipient._id) === String(userId)
    ).length;

    const now = new Date();
    const upcomingSessions = sessions
      .filter(
        (s) =>
          ['pending', 'confirmed'].includes(s.status) &&
          new Date(s.scheduledAt) >= new Date(now.getTime() - 60 * 60 * 1000)
      )
      .slice(0, 4);
    const completedSessions = sessions.filter((s) => s.status === 'completed').length;

    // Build last 6 weeks learning/teaching hours chart data
    const weeklyActivity = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date();
      start.setDate(start.getDate() - (i + 1) * 7);
      const end = new Date();
      end.setDate(end.getDate() - i * 7);
      const label = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      let learned = 0;
      let taught = 0;
      for (const s of sessions) {
        if (s.status !== 'completed') continue;
        const d = new Date(s.completedAt || s.scheduledAt);
        if (d >= start && d < end) {
          const hrs = s.durationMinutes / 60;
          if (String(s.learner?._id || s.learner) === String(userId)) learned += hrs;
          if (String(s.teacher?._id || s.teacher) === String(userId)) taught += hrs;
        }
      }
      weeklyActivity.push({
        week: label,
        learned: Math.round(learned * 10) / 10,
        taught: Math.round(taught * 10) / 10,
      });
    }

    // Top 3 smart matches
    const topMatches = candidates
      .map((c) => {
        const obj = c.toObject();
        return { user: obj, ...computeMatch(req.user, obj) };
      })
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    res.json({
      stats: {
        activeExchanges,
        completedExchanges,
        pendingReceived,
        completedSessions,
        upcomingSessionsCount: upcomingSessions.length,
        unreadMessages,
        hoursLearned: Math.round((req.user.hoursLearned || 0) * 10) / 10,
        hoursTaught: Math.round((req.user.hoursTaught || 0) * 10) / 10,
        averageRating: req.user.averageRating || 0,
        reviewCount: req.user.reviewCount || 0,
        skillsTeachingCount: req.user.skillsToTeach?.length || 0,
        skillsLearningCount: req.user.skillsToLearn?.length || 0,
      },
      weeklyActivity,
      upcomingSessions,
      recentReviews: receivedReviews,
      topMatches,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardData };

