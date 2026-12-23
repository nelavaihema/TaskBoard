const router = require('express').Router();
const protect = require('../middleware/authMiddleware');
const controller = require('../controllers/taskController');
router.use(protect);
router.route('/').get(controller.getTasks).post(controller.createTask);
router
  .route('/:id')
  .get(controller.getTask)
  .put(controller.updateTask)
  .delete(controller.deleteTask);
router.patch('/:id/complete', controller.completeTask);
module.exports = router;
