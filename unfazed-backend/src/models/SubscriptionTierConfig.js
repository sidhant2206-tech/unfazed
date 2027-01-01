const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  tier: { type: String, required: true, unique: true },
  activeClientCap: { type: Number, default: null }, // null = unlimited
  features: [String],
});

module.exports = mongoose.model('SubscriptionTierConfig', schema);