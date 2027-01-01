const router = require('express').Router();
const c = require('../controllers/paymentController');

router.post('/order', c.createOrder);
router.post('/verify', c.verifyPayment);

module.exports = router;