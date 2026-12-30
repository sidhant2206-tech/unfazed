const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const { getMe, updateMe, getPublicProfile } = require('../controllers/therapistController');

router.get('/me', auth, getMe);
router.put('/me', auth, updateMe);
router.get('/public/:slug', getPublicProfile);

module.exports = router;