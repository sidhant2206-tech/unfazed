const mongoose = require('mongoose');

const time = { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5][05]$/ };
const range = { start: time, end: time };

const schema = new mongoose.Schema({
  therapistId: { type: mongoose.Schema.Types.ObjectId, ref: 'Therapist', unique: true },
  timezone: { type: String, default: 'Asia/Kolkata' },
  bufferMinutes: { type: Number, default: 0, min: 0, max: 60, validate: (v) => v % 5 === 0 },
  weekly: [{ day: { type: Number, min: 0, max: 6 }, ...range }],
  overrides: [{ date: String, slots: [range] }],
  blocked: [{ start: Date, end: Date }],
});

module.exports = mongoose.model('Availability', schema);