const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Called after Google OAuth succeeds in Next-Auth
// Next-Auth sends the Google profile here to upsert the user and get a JWT
router.post('/google', async (req, res) => {
  const { name, email, image } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });

  try {
    let user = await User.findOne({ email });
    if (!user) user = await User.create({ name, email, image });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
