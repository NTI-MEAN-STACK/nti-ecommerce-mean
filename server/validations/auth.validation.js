const yup = require('yup');

const signupSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be at most 50 characters')
    .required('Name is required'),

  email: yup
    .string()
    .trim()
    .lowercase()
    .email('Please provide a valid email address')
    .required('Email is required'),

  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

const confirmEmailSchema = yup.object({
  email: yup
    .string()
    .trim()
    .lowercase()
    .email('Please provide a valid email address')
    .required('Email is required'),

  confirmOTP: yup
    .string()
    .trim()
    .length(6, 'OTP must be 6 digits')
    .required('OTP is required'),
});

const resendOTPSchema = yup.object({
  email: yup
    .string()
    .trim()
    .lowercase()
    .email('Please provide a valid email address')
    .required('Email is required'),
});

const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .lowercase()
    .email('Please provide a valid email address')
    .required('Email is required'),

  password: yup.string().required('Password is required'),
});

const forgetPasswordSchema = yup.object({
  email: yup
    .string()
    .trim()
    .lowercase()
    .email('Please provide a valid email address')
    .required('Email is required'),
});

const resetPasswordSchema = yup.object({
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('New password is required'),
});

module.exports = {
  signupSchema,
  confirmEmailSchema,
  resendOTPSchema,
  loginSchema,
  forgetPasswordSchema,
  resetPasswordSchema,
};
