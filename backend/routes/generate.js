const express = require('express');
const axios = require('axios');
const { protect } = require('../middleware/auth');
const Content = require('../models/Content');

const router = express.Router();

// POST /api/generate/infographic
router.post('/infographic', protect, async (req, res) => {
  const { subject, grade, topic } = req.body;
  if (!subject || !grade || !topic)
    return res.status(400).json({ error: 'subject, grade, and topic are required' });

  try {
    // Use Pollinations.ai — no API key required
    const prompt = encodeURIComponent(
      `Educational infographic for ${grade} students about ${topic} in ${subject}. Clean, colorful, labeled diagram.`
    );
    const imageUrl = `https://image.pollinations.ai/prompt/${prompt}?width=1024&height=768&nologo=true`;

    // Save as pending content
    const content = await Content.create({
      subject,
      grade,
      topic,
      type: 'infographic',
      url: imageUrl,
      createdBy: req.user.email,
    });

    res.json({ imageUrl, contentId: content._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/generate/video
router.post('/video', protect, async (req, res) => {
  const { subject, grade, topic } = req.body;
  if (!subject || !grade || !topic)
    return res.status(400).json({ error: 'subject, grade, and topic are required' });

  try {
    // Placeholder: integrate Edge-TTS + Pexels stock footage here
    // For now return a static demo video URL
    const videoUrl = 'https://www.w3schools.com/html/mov_bbb.mp4';

    const content = await Content.create({
      subject,
      grade,
      topic,
      type: 'video',
      url: videoUrl,
      createdBy: req.user.email,
    });

    res.json({ videoUrl, contentId: content._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
