const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: [
      'paper_submitted', 'paper_accepted', 'paper_rejected',
      'paper_revision', 'review_assigned', 'review_submitted',
      'review_due', 'conference_update', 'system', 'message'
    ],
    required: true,
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  relatedPaper: { type: mongoose.Schema.Types.ObjectId, ref: 'Paper' },
  relatedConference: { type: mongoose.Schema.Types.ObjectId, ref: 'Conference' },
  isRead: { type: Boolean, default: false },
  readAt: Date,
  actionUrl: String,
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
}, { timestamps: true });

notificationSchema.index({ recipient: 1, isRead: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
