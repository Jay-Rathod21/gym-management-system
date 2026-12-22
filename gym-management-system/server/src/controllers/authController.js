const User = require("../models/User");
const Member = require("../models/Member");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT token with tokenVersion
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      tokenVersion: user.tokenVersion || 0,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    },
  );
};

// Admin Registration
const registerAdmin = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email and password",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingAdmin = await User.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const adminCount = await User.countDocuments();

    if (adminCount > 0) {
      return res.status(403).json({
        success: false,
        message: "Admin registration is closed",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "Admin",
    });

    const token = generateToken(admin);

    res.status(201).json({
      success: true,
      message: "Admin registered successfully",
      token,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Member Registration
const registerMember = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, phone and password",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPhone = phone.trim();
    const normalizedName = name.trim();

    const gymMember = await Member.findOne({
      email: normalizedEmail,
      phone: normalizedPhone,
    });

    if (!gymMember) {
      return res.status(404).json({
        success: false,
        message:
          "Member record not found. Please contact the gym administrator.",
      });
    }

    if (gymMember.name.toLowerCase().trim() !== normalizedName.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: "Name does not match the registered member record",
      });
    }

    const existingMemberAccount = await User.findOne({
      memberId: gymMember._id,
    });

    if (existingMemberAccount) {
      return res.status(409).json({
        success: false,
        message: "This member already has a login account",
      });
    }

    const existingEmailAccount = await User.findOne({
      email: normalizedEmail,
    });

    if (existingEmailAccount) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const memberAccount = await User.create({
      name: gymMember.name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "Member",
      memberId: gymMember._id,
    });

    const token = generateToken(memberAccount);

    res.status(201).json({
      success: true,
      message: "Member account registered successfully",
      token,
      user: {
        id: memberAccount._id,
        name: memberAccount.name,
        email: memberAccount.email,
        role: memberAccount.role,
        memberId: gymMember._id,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Admin Login
const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    const admin = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!admin || admin.role !== "Admin") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(admin);

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Member Login
const loginMember = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    const memberAccount = await User.findOne({
      email: email.toLowerCase().trim(),
      role: "Member",
    }).select("+password");

    if (!memberAccount) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      memberAccount.password,
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(memberAccount);

    res.status(200).json({
      success: true,
      message: "Member login successful",
      token,
      user: {
        id: memberAccount._id,
        name: memberAccount.name,
        email: memberAccount.email,
        role: memberAccount.role,
        memberId: memberAccount.memberId,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get Admin Profile
const getAdminProfile = async (req, res, next) => {
  try {
    const admin = await User.findById(req.user.id);

    if (!admin || admin.role !== "Admin") {
      return res.status(404).json({
        success: false,
        message: "Admin account not found",
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update Admin Profile
const updateAdminProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.toLowerCase().trim();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 50 characters",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user.id },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already in use",
      });
    }

    const admin = await User.findByIdAndUpdate(
      req.user.id,
      {
        name: trimmedName,
        email: normalizedEmail,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!admin || admin.role !== "Admin") {
      return res.status(404).json({
        success: false,
        message: "Admin account not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Change Password - Shared by Admin and Member
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide current password and new password",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters",
      });
    }

    const user = await User.findById(req.user.id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);

    // Invalidate all previously issued login tokens.
    user.tokenVersion = (user.tokenVersion || 0) + 1;

    // Clear any outstanding password reset link.
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerAdmin,
  registerMember,
  loginAdmin,
  loginMember,
  getAdminProfile,
  updateAdminProfile,

  // Keep the existing route import working.
  changeAdminPassword: changePassword,

  // Shared password-change controller.
  changePassword,
};
