const router = require('express').Router();
const c = require('../controllers/paymentController');

router.post('/order', c.createOrder);
router.post('/verify', c.verifyPayment);
router.get('/invoice', c.downloadInvoice);

module.exports = router;