const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/authController');

router.post('/register', controller.register);
router.post('/login', controller.login);
router.get('/users', auth, controller.listUsers);

module.exports = router;
