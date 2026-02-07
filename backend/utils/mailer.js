const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});


async function sendOtpEmail(toEmail, otp) {
  const html = `
    <p>Your OTP for password reset is: <b>${otp}</b></p>
    <p>This OTP will expire in ${process.env.OTP_EXPIRY_MIN || 10} minutes.</p>
    <p>If you didn't request this, ignore this email.</p>
  `;
  return transporter.sendMail({
    from: process.env.EMAIL_FROM, 
    to: toEmail,
    subject: 'Password Reset OTP',
    html
  });
}

module.exports = { sendOtpEmail };
