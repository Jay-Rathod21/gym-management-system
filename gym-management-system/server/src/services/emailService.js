
const nodemailer = require("nodemailer");

// Create Mailtrap SMTP transporter
const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: Number(process.env.MAILTRAP_PORT),
  secure: Number(process.env.MAILTRAP_PORT) === 465,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

// Send password reset email
const sendPasswordResetEmail = async (email, resetUrl) => {
  const mailOptions = {
    from: {
      name: "FITLIFE Gym",
      address: process.env.MAILTRAP_FROM,
    },
    to: email,
    subject: "FITLIFE - Reset Your Password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; color: #2B362E;">
        <h2 style="color: #2B362E;">FITLIFE Gym</h2>

        <h3>Password Reset Request</h3>

        <p>We received a request to reset your FITLIFE account password.</p>

        <p>Click the button below to set a new password:</p>

        <a href="${resetUrl}"
           style="display: inline-block; padding: 12px 24px; background-color: #2B362E; color: #F5F0E8; text-decoration: none; border-radius: 6px; font-weight: bold;">
          Reset Password
        </a>

        <p>This link expires in 15 minutes.</p>

        <p>If you did not request a password reset, you can safely ignore this email.</p>

        <hr style="border: none; border-top: 1px solid #ddd;">

        <p style="font-size: 12px; color: #777;">
          This is an automated email from FITLIFE Gym Management System.
        </p>
      </div>
    `,
    text: `Reset your FITLIFE password using this link: ${resetUrl}. This link expires in 15 minutes.`,
  };

  await transporter.sendMail(mailOptions);
};

// Verify Mailtrap SMTP connection
const verifyEmailConnection = async () => {
  return transporter.verify();
};

module.exports = {
  sendPasswordResetEmail,
  verifyEmailConnection,
};
