const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  paper: { type: mongoose.Schema.Types.ObjectId, ref: 'Paper', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  conference: { type: mongoose.Schema.Types.ObjectId, ref: 'Conference', required: true },
  scores: {
    originality: { type: Number, min: 1, max: 10 },
    technicalQuality: { type: Number, min: 1, max: 10 },
    presentation: { type: Number, min: 1, max: 10 },
    relevance: { type: Number, min: 1, max: 10 },
    significance: { type: Number, min: 1, max: 10 },
    overall: { type: Number, min: 1, max: 10 },
  },
  confidence: { type: String, enum: ['expert', 'high', 'medium', 'low'], required: true },
  recommendation: {
    type: String,
    enum: ['strong_accept', 'accept', 'weak_accept', 'borderline', 'weak_reject', 'reject', 'strong_reject'],
  },
  summaryReview: { type: String, maxlength: 3000 },
  detailedComments: { type: String, maxlength: 5000 },
  confidentialComments: { type: String, maxlength: 2000 },
  strengthsAndWeaknesses: {
    strengths: [String],
    weaknesses: [String],
    questions: [String],
  },
  status: {
    type: String,
    enum: ['assigned', 'in_progress', 'submitted', 'revised'],
    default: 'assigned',
  },
  isPublic: { type: Boolean, default: false },
  aiAssisted: { type: Boolean, default: false },
  aiSuggestions: {
    summary: String,
    potentialWeaknesses: [String],
    suggestedQuestions: [String],
  },
  dueDate: Date,
  submittedAt: Date,
  revisedAt: Date,
}, { timestamps: true });

reviewSchema.virtual('averageScore').get(function () {
  const s = this.scores;
  const vals = [s.originality, s.technicalQuality, s.presentation, s.relevance, s.significance].filter(Boolean);
  if (!vals.length) return 0;
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);
});

module.exports = mongoose.model('Review', reviewSchema);
