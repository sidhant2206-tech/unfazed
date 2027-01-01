const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const c = require('../controllers/noteController');

router.get('/portal', c.portalNotes);
router.get('/client/:clientId', auth, c.listNotes);
router.post('/client/:clientId', auth, c.createNote);
router.post('/portal-link/:clientId', auth, c.portalLink);

module.exports = router;