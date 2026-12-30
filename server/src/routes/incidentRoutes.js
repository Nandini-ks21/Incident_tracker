const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/incidentController');

router.use(auth);
router.route('/').get(controller.list).post(controller.create);
router.get('/stats', controller.stats); // must come before /:id
router.route('/:id').get(controller.getOne).patch(controller.update).delete(controller.remove);
router.patch('/:id/status', controller.changeStatus);
router.post('/:id/updates', controller.addUpdate);

module.exports = router;
