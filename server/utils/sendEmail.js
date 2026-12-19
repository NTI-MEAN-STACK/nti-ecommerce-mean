const nodemailer = require('nodemailer');
const AppError = require('./AppError');
const logService = require('../features/logs/logs.service');

const sendEmail = async ({ to, subject, html }) => {
  const user = process.env.USER_EMAIL;
  const pass = (process.env.APP_PASSWORD || process.env.USER_PASS || '').replace(
    /\s+/g,
    ''
  );

  if (!user || user === 'your_gmail@gmail.com' || !pass) {
    await logService.createLog({
      level: 'error',
      action: 'EMAIL_CONFIG_MISSING',
      message: 'Email service is not configured (missing USER_EMAIL or APP_PASSWORD)',
      meta: { to, subject },
    });
    throw new AppError(
      'Email service is not configured. Set USER_EMAIL and APP_PASSWORD in .env',
      500
    );
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user,
      pass,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: `"E-Commerce Store" <${user}>`,
      to,
      subject,
      html,
    });

    await logService.createLog({
      level: 'info',
      action: 'EMAIL_SENT',
      message: `Email delivered to SMTP for ${to}`,
      meta: {
        to,
        subject,
        messageId: info.messageId,
        accepted: info.accepted,
      },
    });

    return info;
  } catch (error) {
    await logService.createLog({
      level: 'error',
      action: 'EMAIL_FAILED',
      message: `Failed to send email to ${to}: ${error.message}`,
      meta: { to, subject },
    });
    throw error;
  }
};

module.exports = sendEmail;
