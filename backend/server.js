require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const { apiLimiter, generateLimiter } = require('./middleware/rateLimiter');

const authRoutes      = require('./routes/auth');
const generateRoutes  = require('./routes/generate');
const diagramRoutes   = require('./routes/diagram');
const videoRoutes     = require('./routes/video');
const libraryRoutes   = require('./routes/library');
const adminRoutes     = require('./routes/admin');
const analyticsRoutes = require('./routes/analytics');
const myContentRoutes = require('./routes/myContent');

const app = express();

app.use(cors({ origin: process.env.NEXTAUTH_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '1mb' }));

// Rate limiting
app.use('/api/', apiLimiter);
app.use('/api/generate', generateLimiter);
app.use('/api/diagram/generate', generateLimiter);
app.use('/api/video/generate', generateLimiter);

// Routes
app.use('/api/auth',       authRoutes);
app.use('/api/generate',   generateRoutes);
app.use('/api/diagram',    diagramRoutes);
app.use('/api/video',      videoRoutes);
app.use('/api/library',    libraryRoutes);
app.use('/api/admin',      adminRoutes);
app.use('/api/analytics',  analyticsRoutes);
app.use('/api/my-content', myContentRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Connect DB and start server
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(process.env.PORT || 5000, () =>
      console.log(`Backend running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
