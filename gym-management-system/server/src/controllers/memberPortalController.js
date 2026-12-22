
const Member = require("../models/Member");
const Attendance = require("../models/Attendance");
const Payment = require("../models/Payment");

// Helper: Get the logged-in member's database record
const getLoggedInMember = async (req) => {
  if (!req.user.memberId) {
    return null;
  }

  return await Member.findById(req.user.memberId);
};

// Helper: Calculate membership status from membership dates
const calculateMembershipStatus = (member) => {
  const now = new Date();

  const startDate = member.membershipStartDate || member.joiningDate;
  const endDate = member.membershipEndDate;

  if (startDate && new Date(startDate) > now) {
    return "Pending";
  }

  if (endDate && new Date(endDate) < now) {
    return "Expired";
  }

  // Preserve the existing status for older records
  // that do not yet have an expiry date.
  if (!endDate) {
    return member.membershipStatus;
  }

  return "Active";
};

// 1. Get Member Profile
const getMyProfile = async (req, res, next) => {
  try {
    const member = await getLoggedInMember(req);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member profile not found.",
      });
    }

    res.status(200).json({
      success: true,
      member: {
        ...member.toObject(),
        membershipStatus: calculateMembershipStatus(member),
      },
    });
  } catch (error) {
    next(error);
  }
};

// 2. Update Member Profile
const updateMyProfile = async (req, res, next) => {
  try {
    const member = await getLoggedInMember(req);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member profile not found.",
      });
    }

    // Members can update only these personal details.
    // They cannot change their membership or account status.
    const allowedFields = ["name", "phone", "gender", "age"];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        member[field] = req.body[field];
      }
    });

    await member.save();

    // Keep the linked login account name in sync.
    req.user.name = member.name;
    await req.user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      member: {
        ...member.toObject(),
        membershipStatus: calculateMembershipStatus(member),
      },
    });
  } catch (error) {
    next(error);
  }
};

// 3. Get My Membership
const getMyMembership = async (req, res, next) => {
  try {
    const member = await getLoggedInMember(req);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member profile not found.",
      });
    }

    res.status(200).json({
      success: true,
      membership: {
        membershipType: member.membershipType,
        membershipStatus: calculateMembershipStatus(member),
        joiningDate: member.joiningDate,
        membershipStartDate: member.membershipStartDate,
        membershipEndDate: member.membershipEndDate,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 4. Get My Attendance
const getMyAttendance = async (req, res, next) => {
  try {
    const member = await getLoggedInMember(req);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member profile not found.",
      });
    }

    const attendance = await Attendance.find({
      member: member._id,
    }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: attendance.length,
      attendance,
    });
  } catch (error) {
    next(error);
  }
};

// 5. Get My Payments
const getMyPayments = async (req, res, next) => {
  try {
    const member = await getLoggedInMember(req);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member profile not found.",
      });
    }

    const payments = await Payment.find({
      member: member._id,
    }).sort({ paymentDate: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// 6. Get Member Dashboard Statistics
const getMyDashboard = async (req, res, next) => {
  try {
    const member = await getLoggedInMember(req);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member profile not found.",
      });
    }

    const [totalAttendance, payments] = await Promise.all([
      Attendance.countDocuments({
        member: member._id,
        status: "Present",
      }),
      Payment.find({
        member: member._id,
      }),
    ]);

    const totalPaid = payments
      .filter((payment) => payment.status === "Paid")
      .reduce((total, payment) => total + payment.amount, 0);

    const pendingPayments = payments
      .filter((payment) => payment.status === "Pending")
      .reduce((total, payment) => total + payment.amount, 0);

    res.status(200).json({
      success: true,
      dashboard: {
        name: member.name,
        membershipType: member.membershipType,
        membershipStatus: calculateMembershipStatus(member),
        membershipStartDate: member.membershipStartDate,
        membershipEndDate: member.membershipEndDate,
        totalAttendance,
        totalPaid,
        pendingPayments,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getMyMembership,
  getMyAttendance,
  getMyPayments,
  getMyDashboard,
};
