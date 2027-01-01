const mongoose = require('mongoose');

const schema = new mongoose.Schema(
  {
    therapistId: { type: mongoose.Schema.Types.ObjectId, ref: 'Therapist', required: true },
    sessions: { type: Number, enum: [3, 6, 12], required: true },
    duration: { type: Number, enum: [30, 45, 60, 90], default: 60 },
    perSessionRate: { type: Number, required: true, min: 1 },
    validityDays: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);
schema.index({ therapistId: 1, sessions: 1, duration: 1 }, { unique: true });

module.exports = mongoose.model('Package', schema);