const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const memberRoutes = require("./routes/memberRoutes");
const trainerRoutes = require("./routes/trainerRoutes");
const membershipPlanRoutes = require("./routes/membershipPlanRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const reportRoutes = require("./routes/reportRoutes");
const authRoutes = require("./routes/authRoutes");
const gymSettingsRoutes = require("./routes/gymSettingsRoutes");
const memberPortalRoutes = require("./routes/memberPortalRoutes");
const publicRoutes = require("./routes/publicRoutes");
const renewalRoutes = require("./routes/renewalRoutes");

const app = express();

// Security middleware
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

// Parse JSON requests
app.use(express.json({ limit: "10kb" }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.use("/api", limiter);

// Welcome route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Gym Management System API",
  });
});

// Health check route
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Gym Management System Backend is Running",
    database:
      require("mongoose").connection.readyState === 1
        ? "Connected"
        : "Disconnected",
  });
});

// Public API routes
app.use("/api/v1/public", publicRoutes);

// Admin API routes
app.use("/api/v1/members", memberRoutes);
app.use("/api/v1/trainers", trainerRoutes);
app.use("/api/v1/membership-plans", membershipPlanRoutes);
app.use("/api/v1/attendance", attendanceRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/reports", reportRoutes);
app.use("/api/v1/gym-settings", gymSettingsRoutes);

// Authentication routes
app.use("/api/v1/auth", authRoutes);

// Member Portal routes
app.use("/api/v1/member-portal", memberPortalRoutes);

// Membership Renewal routes
app.use("/api/v1/renewals", renewalRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.message);

  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal Server Error"
        : err.message,
  });
});

module.exports = app;
