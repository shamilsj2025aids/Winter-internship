const express = require('express');
const router = express.Router();
const {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskControllers');

router.route('/')
  .get(listTasks)
  .post(createTask);
router.route('/:id')
  .get(getTask)
  .patch(updateTask)
  .put(updateTask)
  .delete(deleteTask);

router.post('/create', createTask);

module.exports = router;
