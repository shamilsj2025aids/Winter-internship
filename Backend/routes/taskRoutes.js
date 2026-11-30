const express = require('express');
const router = express.Router();
const {
  createTask,
  updateTask,
} = require('../controllers/taskControllers');

router.post('/create', createTask);
router.patch('/:id', updateTask);

module.exports = router;
