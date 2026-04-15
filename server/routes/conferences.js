// conferences.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Conference = require('../models/Conference');

router.get('/', async (req, res) => {
  try {
    const conferences = await Conference.find({ isPublic: true }).populate('chairs', 'name email');
    res.json({ success: true, conferences });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

router.post('/', protect, authorize('chair', 'admin'), async (req, res) => {
  try {
    const conference = await Conference.create({ ...req.body, chairs: [req.user.id] });
    res.status(201).json({ success: true, conference });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const conference = await Conference.findById(req.params.id).populate('chairs', 'name email institution');
    if (!conference) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true, conference });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

router.put('/:id', protect, authorize('chair', 'admin'), async (req, res) => {
  try {
    const conference = await Conference.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, conference });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
