const nodemailer = require('nodemailer');
const AppError = require('./AppError');

const sendEmail = async ({ to, subject, html }) => {
  const user = process.env.USER_EMAIL;
  const pass = (process.env.APP_PASSWORD || process.env.USER_PASS || '').replace(
    /\s+/g,
    ''
  );

  if (!user || user === 'your_gmail@gmail.com' || !pass) {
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

  await transporter.sendMail({
    from: `"E-Commerce Store" <${user}>`,
    to,
    subject,
    html,
  });
};

module.exports = sendEmail;
