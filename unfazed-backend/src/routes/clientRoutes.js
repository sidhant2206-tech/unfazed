const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const c = require('../controllers/clientController');

router.post('/intake', c.submitIntake);
router.get('/', auth, c.listClients);
router.get('/:id', auth, c.getClient);
router.put('/:id', auth, c.updateClient);

module.exports = router;