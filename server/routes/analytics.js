const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getDashboardStats, getAuthorStats } = require('../controllers/analyticsController');

router.get('/dashboard', protect, authorize('chair', 'admin'), getDashboardStats);
router.get('/author', protect, getAuthorStats);

module.exports = router;
