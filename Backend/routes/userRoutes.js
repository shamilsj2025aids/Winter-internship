const express = require('express');
const {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userControllers');

const router = express.Router();

router.route('/')
  .get(listUsers)
  .post(createUser);
router.route('/:id')
  .get(getUser)
  .patch(updateUser)
  .put(updateUser)
  .delete(deleteUser);

module.exports = router;
