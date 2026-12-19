const express = require('express');
const logController = require('./logs.controller');
const auth = require('../../middlewares/authMiddleware');
const restrictTo = require('../../middlewares/restrictTo');

const router = express.Router();

router.use(auth, restrictTo('admin'));

router
  .route('/')
  .get(logController.getLogs)
  .delete(logController.clearLogs);

module.exports = router;
