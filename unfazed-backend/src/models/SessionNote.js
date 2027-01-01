const mongoose = require('mongoose');

const id = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref, required: true });

const schema = new mongoose.Schema(
  {
    therapistId: id('Therapist'),
    clientId: id('Client'),
    type: { type: String, enum: ['private', 'shared'], default: 'private' },
    content: { type: Object, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SessionNote', schema);