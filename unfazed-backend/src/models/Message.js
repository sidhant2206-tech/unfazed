const mongoose = require('mongoose');

const id = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref, required: true });

const schema = new mongoose.Schema(
  {
    therapistId: id('Therapist'),
    clientId: id('Client'),
    sender: { type: String, enum: ['therapist', 'client'], required: true },
    text: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', schema);