const Paper = require('../models/Paper');
const Review = require('../models/Review');
const User = require('../models/User');
const Notification = require('../models/Notification');
const aiService = require('../services/aiService');
const path = require('path');
const fs = require('fs');

exports.submitPaper = async (req, res) => {
  try {
    const { title, abstract, keywords, authors, conferenceId, track, isBlindReview } = req.body;
    if (!req.file) return res.status(400).json({ message: 'Paper file is required' });

    const paper = await Paper.create({
      title,
      abstract,
      keywords: JSON.parse(keywords || '[]'),
      authors: JSON.parse(authors || '[]'),
      submittedBy: req.user.id,
      conference: conferenceId,
      track,
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      isBlindReview: isBlindReview !== 'false',
    });

    // Trigger AI analysis asynchronously
    aiService.analyzePaper(paper._id).catch(console.error);

    // Notify chairs
    await Notification.create({
      recipient: req.user.id,
      type: 'paper_submitted',
      title: 'Paper Submitted Successfully',
      message: `Your paper "${title}" has been submitted and is under initial review.`,
      relatedPaper: paper._id,
    });

    // Update user stats
    await User.findByIdAndUpdate(req.user.id, { $inc: { 'stats.papersSubmitted': 1 } });

    res.status(201).json({ success: true, paper });
  } catch (err) {
    res.status(500).json({ message: 'Submission failed', error: err.message });
  }
};

exports.getPapers = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, conference, search, sortBy = 'createdAt' } = req.query;
    const query = {};

    if (req.user.role === 'author') query.submittedBy = req.user.id;
    if (req.user.role === 'reviewer') query.assignedReviewers = req.user.id;
    if (status) query.status = status;
    if (conference) query.conference = conference;
    if (search) query.$text = { $search: search };

    const papers = await Paper.find(query)
      .populate('submittedBy', 'name email institution')
      .populate('conference', 'name acronym')
      .populate('assignedReviewers', 'name email')
      .sort({ [sortBy]: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Paper.countDocuments(query);
    res.json({ success: true, papers, total, pages: Math.ceil(total / limit), currentPage: page });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPaperById = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id)
      .populate('submittedBy', 'name email institution')
      .populate('conference', 'name acronym dates settings')
      .populate('assignedReviewers', 'name email institution expertise');

    if (!paper) return res.status(404).json({ message: 'Paper not found' });

    paper.viewCount += 1;
    await paper.save();

    const reviews = await Review.find({ paper: paper._id })
      .populate('reviewer', 'name institution');

    res.json({ success: true, paper, reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updatePaperStatus = async (req, res) => {
  try {
    const { status, decision, notes } = req.body;
    const paper = await Paper.findByIdAndUpdate(
      req.params.id,
      { status, decision },
      { new: true }
    ).populate('submittedBy', 'name email');

    if (!paper) return res.status(404).json({ message: 'Paper not found' });

    // Notify author
    await Notification.create({
      recipient: paper.submittedBy._id,
      type: `paper_${decision}`,
      title: `Paper Decision: ${decision.replace('_', ' ').toUpperCase()}`,
      message: `Your paper "${paper.title}" decision: ${decision}. ${notes || ''}`,
      relatedPaper: paper._id,
    });

    res.json({ success: true, paper });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.assignReviewers = async (req, res) => {
  try {
    const { reviewerIds, dueDate } = req.body;
    const paper = await Paper.findByIdAndUpdate(
      req.params.id,
      { assignedReviewers: reviewerIds, status: 'under_review' },
      { new: true }
    );

    // Create review assignments
    for (const reviewerId of reviewerIds) {
      await Review.create({
        paper: paper._id,
        reviewer: reviewerId,
        conference: paper.conference,
        dueDate: new Date(dueDate),
      });

      await Notification.create({
        recipient: reviewerId,
        type: 'review_assigned',
        title: 'New Review Assignment',
        message: `You have been assigned to review paper: "${paper.title}"`,
        relatedPaper: paper._id,
      });
    }

    res.json({ success: true, paper });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAIAnalysis = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);
    if (!paper) return res.status(404).json({ message: 'Paper not found' });

    if (!paper.aiAnalysis || !paper.aiAnalysis.analysedAt) {
      const analysis = await aiService.analyzePaper(paper._id);
      return res.json({ success: true, analysis });
    }

    res.json({ success: true, analysis: paper.aiAnalysis });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.withdrawPaper = async (req, res) => {
  try {
    const paper = await Paper.findOneAndUpdate(
      { _id: req.params.id, submittedBy: req.user.id },
      { status: 'withdrawn' },
      { new: true }
    );
    if (!paper) return res.status(404).json({ message: 'Paper not found or unauthorized' });
    res.json({ success: true, message: 'Paper withdrawn successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.downloadPaper = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);
    if (!paper) return res.status(404).json({ message: 'Paper not found' });
    paper.downloadCount += 1;
    await paper.save();
    res.json({ success: true, fileUrl: paper.fileUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
