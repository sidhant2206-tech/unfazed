const { canAccess } = require('../services/entitlementService');

module.exports = (featureKey) => async (req, res, next) => {
  if (await canAccess(req.therapistId, featureKey)) return next();
  res.status(403).json({ upgrade: true, message: 'Upgrade your plan to use this feature' });
};