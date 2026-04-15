const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');

router.get('/', protect, authorize('chair', 'admin'), async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const q = {};
    if (role) q.role = role;
    if (search) q.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
    const users = await User.find(q).limit(limit * 1).skip((page - 1) * limit);
    const total = await User.countDocuments(q);
    res.json({ success: true, users, total });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

router.get('/reviewers', protect, async (req, res) => {
  try {
    const reviewers = await User.find({ role: { $in: ['reviewer', 'chair'] }, isActive: true })
      .select('name email institution expertise stats');
    res.json({ success: true, reviewers });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ success: true, user });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

router.put('/:id/role', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
    res.json({ success: true, user });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
