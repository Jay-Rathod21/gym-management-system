
const express = require("express");
const rateLimit = require("express-rate-limit");

const router = express.Router();

const {
  registerAdmin,
  registerMember,
  loginAdmin,
  loginMember,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} = require("../controllers/authController");

const {
  forgotPassword,
  resetPassword,
} = require("../controllers/passwordResetController");

const { protect } = require("../middleware/authMiddleware");

// Forgot Password rate limiter
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many password reset requests. Please try again after 15 minutes.",
  },
});

// Admin registration
router.post("/register", registerAdmin);

// Member registration
router.post("/member-register", registerMember);

// Admin login
router.post("/login", loginAdmin);

// Member login
router.post("/member-login", loginMember);

// Forgot password with rate limiting
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);

// Reset password
router.post("/reset-password", resetPassword);

// Protected verification route
router.get("/verify", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication verified successfully",
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      memberId: req.user.memberId || null,
    },
  });
});

// Get Admin Profile
router.get("/profile", protect, getAdminProfile);

// Update Admin Profile
router.put("/profile", protect, updateAdminProfile);

// Change Admin Password
router.put("/change-password", protect, changeAdminPassword);

module.exports = router;
