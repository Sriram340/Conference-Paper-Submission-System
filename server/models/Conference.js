const mongoose = require('mongoose');

const conferenceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  acronym: { type: String, required: true, uppercase: true },
  description: { type: String, maxlength: 2000 },
  website: String,
  venue: { city: String, country: String, virtual: Boolean },
  dates: {
    conferenceStart: Date,
    conferenceEnd: Date,
    submissionDeadline: Date,
    reviewDeadline: Date,
    notificationDate: Date,
    cameraReadyDeadline: Date,
  },
  tracks: [{ name: String, description: String, chairs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] }],
  chairs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  programCommittee: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  topics: [String],
  status: { type: String, enum: ['upcoming', 'open', 'reviewing', 'decided', 'archived'], default: 'upcoming' },
  settings: {
    maxPaperLength: { type: Number, default: 12 },
    allowedFormats: { type: [String], default: ['pdf'] },
    anonymousReview: { type: Boolean, default: true },
    reviewsPerPaper: { type: Number, default: 3 },
    allowAuthorResponse: { type: Boolean, default: true },
    plagiarismCheck: { type: Boolean, default: true },
    aiReviewAssist: { type: Boolean, default: true },
  },
  stats: {
    totalSubmissions: { type: Number, default: 0 },
    accepted: { type: Number, default: 0 },
    rejected: { type: Number, default: 0 },
    underReview: { type: Number, default: 0 },
  },
  isPublic: { type: Boolean, default: true },
  logo: String,
  banner: String,
}, { timestamps: true });

module.exports = mongoose.model('Conference', conferenceSchema);
