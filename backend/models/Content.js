const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true },
    grade: { type: String, required: true },
    topic: { type: String, required: true },
    type: { type: String, enum: ['infographic', 'diagram', 'video'], required: true },
    url: { type: String, required: true, default: 'pending' },
    createdBy: { type: String, required: true }, // teacher email
    public: { type: Boolean, default: false },           // toggled by admin after review
    submittedForReview: { type: Boolean, default: false }, // user explicitly submitted
    likes: { type: Number, default: 0 },
    qualityScore: { type: Number, default: null },
    // Tagging convention: Subject_Grade_Topic
    tag: { type: String },
  },
  { timestamps: true }
);

// Auto-generate tag before save
contentSchema.pre('save', function (next) {
  this.tag = `${this.subject}_${this.grade}_${this.topic}`.replace(/\s+/g, '-');
  next();
});

module.exports = mongoose.model('Content', contentSchema);
