const express = require('express');
const userController = require('./users.controller');
const auth = require('../../middlewares/authMiddleware');
const restrictTo = require('../../middlewares/restrictTo');

const router = express.Router();

// All /users admin management routes require authentication + admin role
router.use(auth, restrictTo('admin'));

// Static routes MUST be defined before '/:id'
router.get('/deleted-users', userController.getDeletedUsers);

router
  .route('/')
  .get(userController.getAllUsers)
  .post(userController.createUser);

router
  .route('/:id')
  .get(userController.getUserById)
  .patch(userController.updateUser)
  .delete(userController.softDeleteUser);

router.patch('/:id/restore', userController.restoreUser);
router.delete('/:id/hard', userController.hardDeleteUser);

module.exports = router;
