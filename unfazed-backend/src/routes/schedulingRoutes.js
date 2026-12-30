const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const c = require('../controllers/schedulingController');

router.get('/availability', auth, c.getAvailability);
router.put('/availability', auth, c.saveAvailability);
router.get('/:slug/slots', c.getSlots);
router.post('/:slug/book', c.book);

module.exports = router;