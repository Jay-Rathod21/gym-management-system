
const nodemailer = require("nodemailer");

// Create Mailtrap SMTP transporter
const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: Number(process.env.MAILTRAP_PORT) || 2525,
  secure: Number(process.env.MAILTRAP_PORT) === 465,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

// Send password reset email
const sendPasswordResetEmail = async (email, resetUrl) => {
  const mailOptions = {
    from: process.env.MAILTRAP_FROM || "hello@fitlife.com",
    to: email,
    subject: "FITLIFE - Reset Your Password",

    text: `You requested a password reset for your FITLIFE account.

Click the link below to reset your password:

${resetUrl}

This link expires in 15 minutes.

If you did not request this, please ignore this email.`,

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #F5F0E8; color: #2B362E;">
        <h1 style="color: #2B362E;">FITLIFE</h1>

        <h2>Password Reset Request</h2>

        <p>We received a request to reset your FITLIFE account password.</p>

        <p>Click the button below to reset your password:</p>

        <a href="${resetUrl}"
          style="display: inline-block; padding: 14px 24px; background: #2B362E; color: white; text-decoration: none; border-radius: 8px;">
          Reset Password
        </a>

        <p style="margin-top: 25px;">
          This link expires in <strong>15 minutes</strong>.
        </p>

        <p>If you did not request a password reset, you can safely ignore this email.</p>

        <hr style="border: 1px solid #B2AB9C;" />

        <p style="font-size: 12px; color: #6B8063;">
          FITLIFE Gym Management System
        </p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

module.exports = { sendPasswordResetEmail };
