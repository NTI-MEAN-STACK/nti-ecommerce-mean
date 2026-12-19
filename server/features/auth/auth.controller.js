const authService = require('./auth.service');

const signup = async (req, res) => {
  const user = await authService.signup(req.body);
  res.status(201).json({
    status: 'success',
    message: 'User created successfully. Please check your email for the OTP.',
    data: { user },
  });
};

const confirmEmail = async (req, res) => {
  await authService.confirmEmail(req.body);
  res.status(200).json({
    status: 'success',
    message: 'Email confirmed successfully. Please login.',
  });
};

const resendOTP = async (req, res) => {
  await authService.resendOTP(req.body);
  res.status(200).json({
    status: 'success',
    message: 'A new OTP has been sent to your email.',
  });
};

const login = async (req, res) => {
  const { user, token } = await authService.login(req.body);
  res.status(200).json({
    status: 'success',
    token,
    data: { user },
  });
};

const forgetPassword = async (req, res) => {
  await authService.forgetPassword(req.body);
  res.status(200).json({
    status: 'success',
    message: 'If this email exists, a password reset link has been sent.',
  });
};

const resetPassword = async (req, res) => {
  await authService.resetPassword(req.params.token, req.body);
  res.status(200).json({
    status: 'success',
    message: 'Password reset successfully. Please login again.',
  });
};

const getMyProfile = async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: { user: req.user },
  });
};

module.exports = {
  signup,
  confirmEmail,
  resendOTP,
  login,
  forgetPassword,
  resetPassword,
  getMyProfile,
};
