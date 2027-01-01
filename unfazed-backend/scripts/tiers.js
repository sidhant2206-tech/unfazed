require('dotenv').config();
const mongoose = require('mongoose');
const TierConfig = require('../src/models/SubscriptionTierConfig');
const Therapist = require('../src/models/Therapist');

const plans = [
  { tier: 'free', activeClientCap: 2, features: [] },
  { tier: 'pro', activeClientCap: null, features: ['advancedAnalytics', 'sessionPackages'] },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const p of plans) await TierConfig.updateOne({ tier: p.tier }, p, { upsert: true });
  const [email, tier] = process.argv.slice(2);
  if (email && tier) await Therapist.updateOne({ email }, { tier });
  console.log('Done');
  await mongoose.disconnect();
})();