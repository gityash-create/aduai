const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    image: { type: String },
    role: { type: String, enum: ['teacher', 'admin'], default: 'teacher' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
