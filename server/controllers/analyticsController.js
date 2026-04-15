const Paper = require('../models/Paper');
const Review = require('../models/Review');
const User = require('../models/User');
const Conference = require('../models/Conference');

exports.getDashboardStats = async (req, res) => {
  try {
    const { conferenceId } = req.query;
    const paperQuery = conferenceId ? { conference: conferenceId } : {};

    const [totalPapers, acceptedPapers, rejectedPapers, underReview, totalReviews, totalUsers] = await Promise.all([
      Paper.countDocuments(paperQuery),
      Paper.countDocuments({ ...paperQuery, decision: 'accept' }),
      Paper.countDocuments({ ...paperQuery, decision: 'reject' }),
      Paper.countDocuments({ ...paperQuery, status: 'under_review' }),
      Review.countDocuments(),
      User.countDocuments(),
    ]);

    const acceptanceRate = totalPapers > 0 ? ((acceptedPapers / totalPapers) * 100).toFixed(1) : 0;

    // Submissions over time (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const submissionsOverTime = await Paper.aggregate([
      { $match: { ...paperQuery, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Status distribution
    const statusDist = await Paper.aggregate([
      { $match: paperQuery },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Score distribution
    const avgScores = await Review.aggregate([
      { $group: {
        _id: null,
        avgOriginality: { $avg: '$scores.originality' },
        avgTechnical: { $avg: '$scores.technicalQuality' },
        avgPresentation: { $avg: '$scores.presentation' },
        avgOverall: { $avg: '$scores.overall' },
      }},
    ]);

    // Top keywords
    const topKeywords = await Paper.aggregate([
      { $match: paperQuery },
      { $unwind: '$keywords' },
      { $group: { _id: '$keywords', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Reviewer activity
    const reviewerActivity = await Review.aggregate([
      { $group: { _id: '$reviewer', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'reviewer' } },
      { $unwind: '$reviewer' },
      { $project: { name: '$reviewer.name', count: 1 } },
    ]);

    res.json({
      success: true,
      stats: {
        totalPapers, acceptedPapers, rejectedPapers,
        underReview, totalReviews, totalUsers,
        acceptanceRate: parseFloat(acceptanceRate),
      },
      charts: {
        submissionsOverTime,
        statusDistribution: statusDist,
        avgScores: avgScores[0] || {},
        topKeywords,
        reviewerActivity,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAuthorStats = async (req, res) => {
  try {
    const papers = await Paper.find({ submittedBy: req.user.id }).populate('conference', 'name acronym');
    const reviews = await Review.find({ reviewer: req.user.id });

    res.json({
      success: true,
      papers,
      stats: {
        submitted: papers.length,
        accepted: papers.filter(p => p.decision === 'accept').length,
        rejected: papers.filter(p => p.decision === 'reject').length,
        pending: papers.filter(p => p.decision === 'pending').length,
        reviewsCompleted: reviews.filter(r => r.status === 'submitted').length,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
