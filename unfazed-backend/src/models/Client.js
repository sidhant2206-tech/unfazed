const mongoose = require('mongoose');

const schema = new mongoose.Schema(
  {
    therapistId: { type: mongoose.Schema.Types.ObjectId, ref: 'Therapist', required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);
schema.index({ therapistId: 1, email: 1 }, { unique: true });

module.exports = mongoose.model('Client', schema);