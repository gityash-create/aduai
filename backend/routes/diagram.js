const express = require('express');
const axios = require('axios');
const { protect } = require('../middleware/auth');
const Content = require('../models/Content');

const router = express.Router();

// Diagram type → Mermaid template factory
const templates = {
  flowchart: (topic) => `flowchart TD
    A[${topic}] --> B[Key Concept 1]
    A --> C[Key Concept 2]
    A --> D[Key Concept 3]
    B --> E[Detail]
    C --> F[Detail]
    D --> G[Detail]`,

  mindmap: (topic) => `mindmap
  root((${topic}))
    Origin
      Cause 1
      Cause 2
    Key Facts
      Fact 1
      Fact 2
    Impact
      Effect 1
      Effect 2`,

  timeline: (topic) => `timeline
    title ${topic} Timeline
    section Early Phase
      Event 1 : Description
      Event 2 : Description
    section Middle Phase
      Event 3 : Description
    section Recent Phase
      Event 4 : Description`,

  cycle: (topic) => `flowchart LR
    A([Start: ${topic}]) --> B[Step 1]
    B --> C[Step 2]
    C --> D[Step 3]
    D --> E[Step 4]
    E --> A`,

  comparison: (topic) => `flowchart LR
    subgraph A [Concept A]
      A1[Feature 1]
      A2[Feature 2]
      A3[Feature 3]
    end
    subgraph B [Concept B]
      B1[Feature 1]
      B2[Feature 2]
      B3[Feature 3]
    end
    A <-->|${topic}| B`,

  hierarchy: (topic) => `flowchart TD
    A[${topic}]
    A --> B[Category 1]
    A --> C[Category 2]
    A --> D[Category 3]
    B --> B1[Sub 1] & B2[Sub 2]
    C --> C1[Sub 1] & C2[Sub 2]
    D --> D1[Sub 1] & D2[Sub 2]`,
};

// Use Gemini to generate real Mermaid diagram code
async function generateWithGemini(subject, grade, topic, diagramType) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const typeInstructions = {
    flowchart: 'a flowchart (flowchart TD) showing the process or relationships',
    mindmap: 'a mindmap showing the main concept and its branches',
    timeline: 'a timeline showing chronological events or steps',
    cycle: 'a circular flowchart showing a repeating process or cycle',
    comparison: 'a side-by-side comparison of two related concepts',
    hierarchy: 'a hierarchy/tree diagram showing classification',
  };

  const prompt = `You are an expert educational content creator.
Generate a Mermaid.js diagram for a ${grade} student about the topic: "${topic}" in ${subject}.
The diagram should be ${typeInstructions[diagramType] || 'a flowchart'}.

Rules:
- Use real, accurate educational content about "${topic}"
- Keep labels short (max 5 words each)
- Make it appropriate for ${grade} level
- Return ONLY the raw Mermaid diagram code, nothing else
- Do not wrap in backticks or markdown
- Use proper Mermaid syntax`;

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
      }
    );
    const text = response.data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch {
    return null;
  }
}

// POST /api/diagram/generate
router.post('/generate', protect, async (req, res) => {
  const { subject, grade, topic, diagramType = 'flowchart' } = req.body;
  if (!subject || !grade || !topic)
    return res.status(400).json({ error: 'subject, grade, and topic are required' });

  if (!templates[diagramType])
    return res.status(400).json({ error: `Invalid diagramType. Choose from: ${Object.keys(templates).join(', ')}` });

  try {
    // Try Gemini first; fall back to template
    let mermaidCode = await generateWithGemini(subject, grade, topic, diagramType);
    const source = mermaidCode ? 'gemini' : 'template';

    if (!mermaidCode) {
      mermaidCode = templates[diagramType](topic);
    }

    // Save as pending content
    const content = await Content.create({
      subject,
      grade,
      topic,
      type: 'diagram',
      url: 'pending', // SVG stored client-side; URL updated when user saves
      createdBy: req.user.email,
    });

    res.json({ mermaidCode, diagramType, source, contentId: content._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/diagram/save/:id  — called after client renders and uploads SVG
router.patch('/save/:id', protect, async (req, res) => {
  const { url } = req.body;
  try {
    const content = await Content.findByIdAndUpdate(req.params.id, { url }, { new: true });
    res.json(content);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
