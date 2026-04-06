const express = require('express');
const axios = require('axios');
const { protect } = require('../middleware/auth');
const Content = require('../models/Content');

const router = express.Router();

// Use Gemini to write a structured educational script
async function generateScript(subject, grade, topic) {
  const apiKey = process.env.GEMINI_API_KEY;

  const prompt = `You are an expert educational content creator.
Write a short video script for a ${grade} student about "${topic}" in ${subject}.

Return ONLY a valid JSON object with this exact structure (no markdown, no backticks):
{
  "title": "Video title here",
  "duration": "Estimated duration e.g. 3-4 minutes",
  "sections": [
    {
      "heading": "Section title",
      "narration": "2-3 sentences of narration text appropriate for ${grade} level.",
      "searchQuery": "2-3 word Pexels video search query relevant to this section"
    }
  ]
}

Rules:
- Exactly 5 sections
- Each narration: 2-3 clear, simple sentences
- searchQuery must be generic enough to find stock footage (e.g. "green plants sunlight", "scientist lab", "earth atmosphere")
- Make content accurate and age-appropriate for ${grade}`;

  if (!apiKey) {
    // Fallback script when no Gemini key
    return {
      title: `Introduction to ${topic}`,
      duration: '3-4 minutes',
      sections: [
        { heading: 'Introduction', narration: `Welcome to this lesson about ${topic} in ${subject}. Today we will explore the key concepts and ideas that make this topic important. Let us begin our journey of discovery.`, searchQuery: 'education classroom students' },
        { heading: 'What is it?', narration: `${topic} is a fundamental concept in ${subject}. Understanding it helps us make sense of the world around us. It forms the basis for many other important ideas.`, searchQuery: `${topic.split(' ')[0]} nature science` },
        { heading: 'Key Facts', narration: `There are several important facts to know about ${topic}. Scientists and experts have studied this for many years. These discoveries have changed how we understand our world.`, searchQuery: 'scientist research discovery' },
        { heading: 'Real World Examples', narration: `We can see ${topic} in action all around us in daily life. From nature to technology, its effects are everywhere. Recognising these examples helps us understand the concept better.`, searchQuery: 'nature environment world' },
        { heading: 'Summary', narration: `Today we learned about the key aspects of ${topic}. Remember the main ideas we covered and how they connect to ${subject}. Keep exploring and asking questions!`, searchQuery: 'students learning success' },
      ],
    };
  }

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.5, maxOutputTokens: 1200 },
    }
  );

  const raw = response.data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  // Strip any accidental markdown fences
  const clean = raw.replace(/^```json?\s*/i, '').replace(/```\s*$/i, '').trim();
  return JSON.parse(clean);
}

// Fetch a relevant video clip from Pexels for a search query
async function fetchPexelsClip(query) {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await axios.get('https://api.pexels.com/videos/search', {
      headers: { Authorization: apiKey },
      params: { query, per_page: 3, orientation: 'landscape' },
    });

    const videos = response.data.videos;
    if (!videos?.length) return null;

    // Pick the first video; prefer HD (1280) or SD fallback
    const video = videos[0];
    const file =
      video.video_files.find((f) => f.quality === 'hd' && f.width <= 1280) ||
      video.video_files.find((f) => f.quality === 'sd') ||
      video.video_files[0];

    return {
      url: file?.link || null,
      thumbnail: video.image,
      pexelsUrl: video.url,
      photographer: video.user.name,
    };
  } catch {
    return null;
  }
}

// POST /api/video/generate
router.post('/generate', protect, async (req, res) => {
  const { subject, grade, topic } = req.body;
  if (!subject || !grade || !topic)
    return res.status(400).json({ error: 'subject, grade, and topic are required' });

  try {
    // 1. Generate script
    const script = await generateScript(subject, grade, topic);

    // 2. Fetch video clips for each section in parallel
    const sectionsWithClips = await Promise.all(
      script.sections.map(async (section) => {
        const clip = await fetchPexelsClip(section.searchQuery);
        return { ...section, clip };
      })
    );

    // 3. Save as pending content
    const content = await Content.create({
      subject,
      grade,
      topic,
      type: 'video',
      url: sectionsWithClips[0]?.clip?.thumbnail || '',
      createdBy: req.user.email,
    });

    res.json({
      title: script.title,
      duration: script.duration,
      sections: sectionsWithClips,
      contentId: content._id,
      hasPexels: !!process.env.PEXELS_API_KEY,
      hasGemini: !!process.env.GEMINI_API_KEY,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
