const express = require('express');
const { protect } = require('../middleware/auth');
const Content = require('../models/Content');

const router = express.Router();

// GET /api/analytics
router.get('/', protect, async (req, res) => {
  try {
    const [topSubjects, gradeBreakdown, topTopics, totalGenerated] = await Promise.all([
      Content.aggregate([
        { $match: { createdBy: req.user.email } },
        { $group: { _id: '$subject', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $project: { subject: '$_id', count: 1, _id: 0 } },
      ]),
      Content.aggregate([
        { $match: { createdBy: req.user.email } },
        { $group: { _id: '$grade', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { grade: '$_id', count: 1, _id: 0 } },
      ]),
      Content.aggregate([
        { $match: { createdBy: req.user.email } },
        { $group: { _id: '$topic', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $project: { topic: '$_id', count: 1, _id: 0 } },
      ]),
      Content.countDocuments({ createdBy: req.user.email }),
    ]);

    res.json({ topSubjects, gradeBreakdown, topTopics, totalGenerated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
