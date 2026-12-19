const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { customAlphabet } = require('nanoid');

const User = require('../users/users.model');
const AppError = require('../../utils/AppError');
const sendEmail = require('../../utils/sendEmail');
const emailTemplate = require('../../utils/emailTemplate');

const generateOTP = customAlphabet('0123456789', 6);
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes

class AuthService {
  async #createHashedOTP() {
    const otp = generateOTP();
    const rounds = Number(process.env.SALT_ROUNDS) || 10;
    const hashedOTP = await bcrypt.hash(otp, rounds);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);
    return { otp, hashedOTP, expiresAt };
  }

  async signup(body) {
    const existingUser = await User.findOne({ email: body.email });
    if (existingUser) {
      throw new AppError('This email is already registered', 409);
    }

    const { otp, hashedOTP, expiresAt } = await this.#createHashedOTP();

    const user = await User.create({
      name: body.name,
      email: body.email,
      password: body.password,
      confirmOTP: hashedOTP,
      confirmOTPExpired: expiresAt,
    });

    try {
      await sendEmail({
        to: user.email,
        subject: 'Confirm Your Email — E-Commerce Store',
        html: emailTemplate({
          name: user.name,
          title: 'Confirm Your Email',
          message: 'Use the 6-digit OTP code below to verify your account:',
          otp,
        }),
      });
    } catch (err) {
      await User.deleteOne({ _id: user._id });
      throw err;
    }

    return user;
  }

  async confirmEmail({ email, confirmOTP }) {
    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (user.isConfirmed) {
      throw new AppError('Email is already confirmed', 400);
    }

    if (!user.confirmOTP || !user.confirmOTPExpired) {
      throw new AppError('Invalid or expired OTP', 400);
    }

    if (user.confirmOTPExpired.getTime() < Date.now()) {
      throw new AppError('OTP has expired, please request a new one', 400);
    }

    const isMatch = await bcrypt.compare(String(confirmOTP), user.confirmOTP);
    if (!isMatch) {
      throw new AppError('Invalid OTP', 400);
    }

    user.isConfirmed = true;
    user.confirmOTP = undefined;
    user.confirmOTPExpired = undefined;
    await user.save();
  }

  async resendOTP({ email }) {
    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (user.isConfirmed) {
      throw new AppError('Email is already confirmed', 400);
    }

    // 60-second cooldown between OTP requests
    if (
      user.confirmOTPExpired &&
      user.confirmOTPExpired.getTime() - 9 * 60 * 1000 > Date.now()
    ) {
      throw new AppError('Please wait a minute before requesting a new OTP', 429);
    }

    const { otp, hashedOTP, expiresAt } = await this.#createHashedOTP();
    user.confirmOTP = hashedOTP;
    user.confirmOTPExpired = expiresAt;
    await user.save();

    await sendEmail({
      to: user.email,
      subject: 'Resend OTP — E-Commerce Store',
      html: emailTemplate({
        name: user.name,
        title: 'New Verification Code',
        message: 'Here is your new 6-digit OTP code to confirm your email:',
        otp,
      }),
    });
  }

  async login({ email, password }) {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.isConfirmed) {
      throw new AppError('Please confirm your email first', 403);
    }

    const token = await user.generateToken();
    return { user, token };
  }

  async forgetPassword({ email }) {
    const user = await User.findOne({ email });
    if (!user) {
      return;
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');
    user.resetTokenExpired = new Date(Date.now() + OTP_TTL_MS);
    await user.save({ validateBeforeSave: false });

    const baseUrl = process.env.FRONT_END_LINK || 'http://localhost:3000';
    const resetUrl = `${baseUrl}/auth/reset-password/${rawToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Password Reset Request — E-Commerce Store',
        html: emailTemplate({
          name: user.name,
          title: 'Reset Your Password',
          message: 'Click the button below to set a new password:',
          actionUrl: resetUrl,
          actionText: 'Reset Password',
        }),
      });
    } catch (err) {
      user.resetToken = undefined;
      user.resetTokenExpired = undefined;
      await user.save({ validateBeforeSave: false });
      throw err;
    }
  }

  async resetPassword(rawToken, { password }) {
    const hashedToken = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    const user = await User.findOne({ resetToken: hashedToken });
    if (
      !user ||
      !user.resetTokenExpired ||
      user.resetTokenExpired.getTime() < Date.now()
    ) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    user.password = password;
    user.resetToken = undefined;
    user.resetTokenExpired = undefined;
    user.tokenVersion += 1;
    await user.save();
  }
}

module.exports = new AuthService();
