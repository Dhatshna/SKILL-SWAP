const mongoose = require('mongoose');

const exchangeRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    offeredSkill: {
      type: String,
      required: [true, 'Offered skill is required'],
      trim: true,
      maxlength: 60,
    },
    requestedSkill: {
      type: String,
      required: [true, 'Requested skill is required'],
      trim: true,
      maxlength: 60,
    },
    message: {
      type: String,
      trim: true,
      maxlength: [600, 'Message cannot exceed 600 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled', 'completed'],
      default: 'pending',
    },
    respondedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    completedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

exchangeRequestSchema.index({ sender: 1, recipient: 1, status: 1 });
exchangeRequestSchema.index({ recipient: 1, status: 1 });

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);

