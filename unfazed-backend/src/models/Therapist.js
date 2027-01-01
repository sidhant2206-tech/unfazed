const mongoose = require('mongoose');

const therapistSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    tier: { type: String, default: 'free' },
    bio: { type: String, default: '' },
    specializations: [String],
    languages: [String],
    services: [{ title: String, description: String, duration: Number, price: Number }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Therapist', therapistSchema);