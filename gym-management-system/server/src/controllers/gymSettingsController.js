
const GymSettings = require("../models/GymSettings");

// Get Gym Information
const getGymSettings = async (req, res, next) => {
  try {
    let settings = await GymSettings.findOne();

    // Create default settings if none exist
    if (!settings) {
      settings = await GymSettings.create({
        gymName: "My Gym",
        phone: "",
        email: "",
        address: "",
      });
    }

    res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    next(error);
  }
};

// Update Gym Information
const updateGymSettings = async (req, res, next) => {
  try {
    const { gymName, phone, email, address } = req.body;

    if (!gymName || !gymName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Gym name is required",
      });
    }

    if (gymName.trim().length < 2 || gymName.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Gym name must be between 2 and 100 characters",
      });
    }

    if (phone && !/^\d{10}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 10 digits",
      });
    }

    const normalizedEmail = (email || "").trim().toLowerCase();

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid gym email address",
      });
    }

    let settings = await GymSettings.findOne();

    if (!settings) {
      settings = new GymSettings();
    }

    settings.gymName = gymName.trim();
    settings.phone = (phone || "").trim();
    settings.email = normalizedEmail;
    settings.address = (address || "").trim();

    await settings.save();

    res.status(200).json({
      success: true,
      message: "Gym information updated successfully",
      settings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getGymSettings,
  updateGymSettings,
};
