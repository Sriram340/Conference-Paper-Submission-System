const mongoose = require('mongoose');

const paperSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 300 },
  abstract: { type: String, required: true, maxlength: 2000 },
  keywords: [{ type: String }],
  authors: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String,
    email: String,
    institution: String,
    isCorresponding: { type: Boolean, default: false },
    order: Number,
  }],
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  conference: { type: mongoose.Schema.Types.ObjectId, ref: 'Conference', required: true },
  track: { type: String },
  fileUrl: { type: String, required: true },
  fileName: String,
  fileSize: Number,
  supplementaryFiles: [{ url: String, name: String }],
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under_review', 'revision_required', 'accepted', 'rejected', 'withdrawn'],
    default: 'submitted',
  },
  decision: {
    type: String,
    enum: ['pending', 'accept', 'reject', 'major_revision', 'minor_revision'],
    default: 'pending',
  },
  aiAnalysis: {
    plagiarismScore: Number,
    noveltyScore: Number,
    clarityScore: Number,
    methodologyScore: Number,
    overallScore: Number,
    summary: String,
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    analysedAt: Date,
  },
  assignedReviewers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  submissionNumber: { type: String, unique: true },
  version: { type: Number, default: 1 },
  previousVersions: [{
    fileUrl: String,
    version: Number,
    submittedAt: Date,
    changeNotes: String,
  }],
  isBlindReview: { type: Boolean, default: true },
  viewCount: { type: Number, default: 0 },
  downloadCount: { type: Number, default: 0 },
  tags: [String],
  submittedAt: { type: Date, default: Date.now },
}, { timestamps: true });

paperSchema.pre('save', async function (next) {
  if (this.isNew) {
    const count = await mongoose.model('Paper').countDocuments();
    this.submissionNumber = `ACPSRS-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

paperSchema.index({ title: 'text', abstract: 'text', keywords: 'text' });

module.exports = mongoose.model('Paper', paperSchema);
