const requireFeature = require('../middleware/entitlementMiddleware');
const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const c = require('../controllers/paymentController');

router.post('/order', c.createOrder);
router.post('/verify', c.verifyPayment);
router.get('/invoice', c.downloadInvoice);
router.post('/packages', auth, requireFeature('sessionPackages'), c.savePackage);
router.get('/packages/:slug', c.listPackages);
router.post('/package-order', c.createPackageOrder);

module.exports = router;