const express = require('express');
const { protect } = require('../middleware/auth');
const Content = require('../models/Content');

const router = express.Router();

// GET /api/my-content — all content created by the logged-in teacher
router.get('/', protect, async (req, res) => {
  try {
    const items = await Content.find({ createdBy: req.user.email }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/my-content/:id — delete own content (only if not yet public)
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Content.findOne({ _id: req.params.id, createdBy: req.user.email });
    if (!item) return res.status(404).json({ error: 'Not found or not yours' });
    if (item.public) return res.status(400).json({ error: 'Cannot delete content already in the public library' });
    await item.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
