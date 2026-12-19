const express = require('express');
const authController = require('./auth.controller');
const auth = require('../../middlewares/authMiddleware');
const validate = require('../../middlewares/validate');
const {
  signupSchema,
  confirmEmailSchema,
  resendOTPSchema,
  loginSchema,
  forgetPasswordSchema,
  resetPasswordSchema,
} = require('../../validations/auth.validation');

const router = express.Router();

router.post('/signup', validate(signupSchema), authController.signup);
router.post('/confirm-email', validate(confirmEmailSchema), authController.confirmEmail);
router.post('/resend-otp', validate(resendOTPSchema), authController.resendOTP);
router.post('/login', validate(loginSchema), authController.login);
router.post('/forget-password', validate(forgetPasswordSchema), authController.forgetPassword);
router.post(
  '/reset-password/:token',
  validate(resetPasswordSchema),
  authController.resetPassword
);
router.get('/me', auth, authController.getMyProfile);

module.exports = router;
