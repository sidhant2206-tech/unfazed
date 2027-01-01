const mongoose = require('mongoose');

const id = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref, required: true });

const schema = new mongoose.Schema(
  {
    therapistId: id('Therapist'),
    clientId: id('Client'),
    packageId: id('Package'),
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', unique: true },
    totalSessions: { type: Number, required: true },
    usedSessions: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
    
  },
  { timestamps: true }
);

module.exports = mongoose.model('ClientPackage', schema);