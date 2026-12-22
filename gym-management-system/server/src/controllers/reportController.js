
const Member = require("../models/Member");
const Trainer = require("../models/Trainer");
const Attendance = require("../models/Attendance");
const Payment = require("../models/Payment");

// @desc Get overall gym reports
// @route GET /api/v1/reports/overview
const getReportOverview = async (req, res, next) => {
  try {
    const [
      totalMembers,
      activeMembers,
      expiredMembers,
      pendingMembers,
      totalTrainers,
      activeTrainers,
      totalAttendance,
      totalPayments,
      paidPayments,
      pendingPayments,
    ] = await Promise.all([
      Member.countDocuments(),
      Member.countDocuments({ membershipStatus: "Active" }),
      Member.countDocuments({ membershipStatus: "Expired" }),
      Member.countDocuments({ membershipStatus: "Pending" }),
      Trainer.countDocuments(),
      Trainer.countDocuments({ status: "Active" }),
      Attendance.countDocuments(),
      Payment.countDocuments(),
      Payment.aggregate([
        { $match: { status: "Paid" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Payment.aggregate([
        { $match: { status: "Pending" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      overview: {
        totalMembers,
        activeMembers,
        expiredMembers,
        pendingMembers,
        totalTrainers,
        activeTrainers,
        totalAttendance,
        totalPayments,
        totalRevenue: paidPayments[0]?.total || 0,
        pendingRevenue: pendingPayments[0]?.total || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReportOverview,
};
