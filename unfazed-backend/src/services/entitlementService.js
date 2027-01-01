const Therapist = require('../models/Therapist');
const Client = require('../models/Client');
const TierConfig = require('../models/SubscriptionTierConfig');

exports.canAccess = async (therapistId, featureKey) => {
  const therapist = await Therapist.findById(therapistId);
  const config = therapist && (await TierConfig.findOne({ tier: therapist.tier }));
  if (!config) return false;
  if (featureKey === 'moreActiveClients') {
    if (config.activeClientCap === null) return true;
    return (await Client.countDocuments({ therapistId, status: 'active' })) < config.activeClientCap;
  }
  return config.features.includes(featureKey);
};