const mongoose = require('mongoose');

const id = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref, required: true });

const schema = new mongoose.Schema(
  {
    therapistId: id('Therapist'),
    clientId: id('Client'),
    start: Date,
    end: Date,
    cells: [Number], // 5-minute blocks taken by this session, including buffer
    reminderSent: Boolean,
    followUpSent: Boolean,
    status: { type: String, enum: ['booked', 'cancelled', 'completed', 'no-show'], default: 'booked' },
  },
  { timestamps: true }
);
// The database itself rejects two overlapping bookings
schema.index({ therapistId: 1, cells: 1 }, { unique: true, partialFilterExpression: { status: 'booked' } });

module.exports = mongoose.model('Session', schema);