// reviews.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Review = require('../models/Review');
const Paper = require('../models/Paper');
const aiService = require('../services/aiService');

router.get('/', protect, async (req, res) => {
  try {
    const q = req.user.role === 'reviewer' ? { reviewer: req.user.id } : {};
    const reviews = await Review.find(q).populate('paper', 'title submissionNumber').populate('reviewer', 'name');
    res.json({ success: true, reviews });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

router.post('/:paperId', protect, authorize('reviewer', 'chair', 'admin'), async (req, res) => {
  try {
    const { scores, confidence, recommendation, summaryReview, detailedComments, confidentialComments, strengthsAndWeaknesses } = req.body;
    const review = await Review.findOneAndUpdate(
      { paper: req.params.paperId, reviewer: req.user.id },
      { scores, confidence, recommendation, summaryReview, detailedComments, confidentialComments, strengthsAndWeaknesses, status: 'submitted', submittedAt: new Date() },
      { new: true, upsert: true }
    );
    res.json({ success: true, review });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

router.get('/:paperId/ai-suggestions', protect, async (req, res) => {
  try {
    const suggestions = await aiService.generateReviewSuggestions(req.params.paperId);
    res.json({ success: true, suggestions });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
