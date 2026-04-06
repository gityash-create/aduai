const express = require('express');
const { protect, adminOnly } = require('../middleware/auth');
const Content = require('../models/Content');
const User = require('../models/User');
const { sendApprovalEmail } = require('../utils/mailer');

const router = express.Router();

// GET /api/admin/stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [totalContent, totalPublic, totalPending, totalUsers, byType] = await Promise.all([
      Content.countDocuments(),
      Content.countDocuments({ public: true }),
      Content.countDocuments({ public: false, submittedForReview: true }),
      User.countDocuments(),
      Content.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $project: { type: '$_id', count: 1, _id: 0 } },
      ]),
    ]);
    res.json({ totalContent, totalPublic, totalPending, totalUsers, byType });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/pending
router.get('/pending', protect, adminOnly, async (req, res) => {
  try {
    const items = await Content.find({ public: false, submittedForReview: true }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/admin/review/:id
router.patch('/review/:id', protect, adminOnly, async (req, res) => {
  const { approved } = req.body;
  try {
    if (approved) {
      const { qualityScore } = req.body;
      const update = { public: true };
      if (qualityScore !== undefined) update.qualityScore = Number(qualityScore);
      const item = await Content.findByIdAndUpdate(req.params.id, update, { new: true });
      sendApprovalEmail(item.createdBy, item.topic, true).catch(() => {}); // non-blocking
      res.json(item);
    } else {
      const item = await Content.findById(req.params.id);
      if (item) {
        sendApprovalEmail(item.createdBy, item.topic, false).catch(() => {}); // non-blocking
        await item.deleteOne();
      }
      res.json({ message: 'Content rejected and removed' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
