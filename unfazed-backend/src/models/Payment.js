const mongoose = require('mongoose');

const id = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref, required: true });

const schema = new mongoose.Schema(
  {
    therapistId: id('Therapist'),
    clientId: id('Client'),
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
        packageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Package' },
    order_id: { type: String, required: true, unique: true },
    gateway_transaction_id: String,
    amount: { type: Number, required: true },
    platform_fee: { type: Number, default: 0 },
    net_amount: Number,
    status: { type: String, enum: ['created', 'paid', 'failed'], default: 'created' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', schema);