const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const requireFeature = require('../middleware/entitlementMiddleware');
const c = require('../controllers/analyticsController');

router.get('/summary', auth, c.summary);
router.get('/revenue', auth, requireFeature('advancedAnalytics'), c.revenue);

module.exports = router;