
const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Member name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: true,
    },

    age: {
      type: Number,
      required: true,
      min: 16,
    },

    membershipType: {
      type: String,
      enum: ["Monthly", "Quarterly", "Half-Yearly", "Yearly"],
      required: true,
    },

    joiningDate: {
      type: Date,
      default: Date.now,
    },

    membershipStartDate: {
      type: Date,
      default: Date.now,
    },

    membershipEndDate: {
      type: Date,
      default: null,
    },

    membershipStatus: {
      type: String,
      enum: ["Active", "Expired", "Pending"],
      default: "Active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Member", memberSchema);
