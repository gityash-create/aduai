const express = require('express');
const Content = require('../models/Content');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/library
// Query params: subject, grade, type, search, page, limit, sort
router.get('/', async (req, res) => {
  const { subject, grade, type, search, page = 1, limit = 12, sort = 'newest' } = req.query;

  const filter = { public: true };
  if (subject) filter.subject = new RegExp(subject, 'i');
  if (grade)   filter.grade   = new RegExp(grade, 'i');
  if (type && type !== 'all') filter.type = type;
  if (search)  filter.$or = [
    { topic:   new RegExp(search, 'i') },
    { subject: new RegExp(search, 'i') },
    { tag:     new RegExp(search, 'i') },
  ];

  const sortMap = {
    newest:  { createdAt: -1 },
    popular: { likes: -1 },
    oldest:  { createdAt: 1 },
  };

  try {
    const total = await Content.countDocuments(filter);
    const items = await Content.find(filter)
      .sort(sortMap[sort] || sortMap.newest)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      items,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/library/submit/:id  — teacher submits their generated content for review
router.post('/submit/:id', protect, async (req, res) => {
  try {
    const content = await Content.findOne({ _id: req.params.id, createdBy: req.user.email });
    if (!content) return res.status(404).json({ error: 'Content not found or not yours' });
    if (content.public) return res.status(400).json({ error: 'Already in the public library' });
    if (content.submittedForReview) return res.status(400).json({ error: 'Already submitted for review' });

    content.submittedForReview = true;
    await content.save();
    res.json({ message: 'Submitted for admin review', content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/library/like/:id  — toggle like on a public item
router.post('/like/:id', protect, async (req, res) => {
  try {
    const content = await Content.findOne({ _id: req.params.id, public: true });
    if (!content) return res.status(404).json({ error: 'Content not found' });
    content.likes = (content.likes || 0) + 1;
    await content.save();
    res.json({ likes: content.likes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/library/subjects  — distinct subject list for filter dropdown
router.get('/subjects', async (req, res) => {
  try {
    const subjects = await Content.distinct('subject', { public: true });
    res.json(subjects.sort());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
