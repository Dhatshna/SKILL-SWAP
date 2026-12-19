const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    exchange: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExchangeRequest',
      default: null,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    partner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Session title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    skillTopic: {
      type: String,
      required: [true, 'Skill topic is required'],
      trim: true,
      maxlength: [60, 'Skill topic cannot exceed 60 characters'],
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    learner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scheduledAt: {
      type: Date,
      required: [true, 'Session date and time are required'],
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: [15, 'Session must be at least 15 minutes'],
      max: [240, 'Session cannot exceed 4 hours'],
      default: 60,
    },
    mode: {
      type: String,
      enum: ['online', 'in-person'],
      default: 'online',
    },
    meetingLinkOrLocation: {
      type: String,
      trim: true,
      maxlength: [250, 'Meeting link or location cannot exceed 250 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'declined'],
      default: 'pending',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

sessionSchema.index({ organizer: 1, scheduledAt: 1 });
sessionSchema.index({ partner: 1, scheduledAt: 1 });

module.exports = mongoose.model('Session', sessionSchema);

