
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { sendPasswordResetEmail } = require("../services/emailService");

// Request password reset
const forgotPassword = async (req, res, next) => {
  let user = null;
  let hashedToken = null;

  try {
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide your email address.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    user = await User.findOne({ email: normalizedEmail });

    // Keep the response identical for unknown email addresses.
    const genericResponse = {
      success: true,
      message:
        "If an account with that email exists, a password reset link has been sent.",
    };

    if (!user) {
      return res.status(200).json(genericResponse);
    }

    // Generate a secure random reset token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the SHA-256 hash of the token.
    hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const clientUrl = process.env.CLIENT_URL;

    if (!clientUrl) {
      throw new Error("CLIENT_URL is not configured.");
    }

    const resetUrl = `${clientUrl.replace(/\/$/, "")}/reset-password?token=${resetToken}`;

    // Send the reset email.
    await sendPasswordResetEmail(user.email, resetUrl);

    return res.status(200).json(genericResponse);
  } catch (error) {
    // If email delivery fails, remove the token created by this request.
    if (user && hashedToken) {
      try {
        await User.updateOne(
          {
            _id: user._id,
            passwordResetToken: hashedToken,
          },
          {
            $unset: {
              passwordResetToken: 1,
              passwordResetExpires: 1,
            },
          }
        );
      } catch (cleanupError) {
        console.error(
          "Failed to clear password reset token:",
          cleanupError.message
        );
      }
    }

    console.error("Forgot password email error:", error.message);

    return res.status(503).json({
      success: false,
      message:
        "We could not send the password reset email right now. Please try again later.",
    });
  }
};

// Reset password using the reset token
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required.",
      });
    }

    if (typeof token !== "string" || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid reset request.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    // Hash the token received from the reset link.
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find a user with a matching, unexpired reset token.
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select("+passwordResetToken +passwordResetExpires +password");

    if (!user) {
      return res.status(400).json({
        success: false,
        message:
          "Reset link is invalid or expired. Please request a new link.",
      });
    }

    // Hash the new password.
    user.password = await bcrypt.hash(password, 12);

    // Clear reset fields so the link cannot be reused.
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    // Invalidate existing sessions.
    user.tokenVersion = (user.tokenVersion || 0) + 1;

    await user.save();

    return res.status(200).json({
      success: true,
      message:
        "Password reset successfully. Please log in with your new password.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  forgotPassword,
  resetPassword,
};
