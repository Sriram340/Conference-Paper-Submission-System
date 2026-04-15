const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect, authorize } = require('../middleware/auth');
const {
  submitPaper, getPapers, getPaperById,
  updatePaperStatus, assignReviewers, getAIAnalysis,
  withdrawPaper, downloadPaper
} = require('../controllers/paperController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    cb(null, `paper-${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed'), false);
  },
});

router.get('/', protect, getPapers);
router.post('/', protect, authorize('author', 'admin'), upload.single('paper'), submitPaper);
router.get('/:id', protect, getPaperById);
router.put('/:id/status', protect, authorize('chair', 'admin'), updatePaperStatus);
router.post('/:id/assign-reviewers', protect, authorize('chair', 'admin'), assignReviewers);
router.get('/:id/ai-analysis', protect, getAIAnalysis);
router.put('/:id/withdraw', protect, withdrawPaper);
router.get('/:id/download', protect, downloadPaper);

module.exports = router;
