
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../MemberAuth.css";

function MemberDashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/member-portal/dashboard");
        setDashboard(response.data.dashboard);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your dashboard."
        );

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/member-login", { replace: true });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="member-dashboard-state">
        <div className="member-dashboard-loader"></div>
        <p>Preparing your fitness overview...</p>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="member-dashboard-state">
        <div className="member-dashboard-error">
          {error || "Dashboard information is unavailable."}
        </div>
        <button
          className="member-dashboard-retry"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  const stats = [
    {
      number: "01",
      icon: "✦",
      label: "Membership Plan",
      value: dashboard.membershipType || "Not assigned",
      description: "Your current plan",
    },
    {
      number: "02",
      icon: "✓",
      label: "Total Attendance",
      value: dashboard.totalAttendance ?? 0,
      description: "Successful gym visits",
    },
    {
      number: "03",
      icon: "₹",
      label: "Total Paid",
      value: formatCurrency(dashboard.totalPaid),
      description: "Recorded payments",
    },
    {
      number: "04",
      icon: "⌛",
      label: "Pending Payments",
      value: formatCurrency(dashboard.pendingPayments),
      description: "Outstanding amount",
    },
  ];

  const quickLinks = [
    {
      number: "01",
      title: "My Membership",
      description: "View your current membership details and status.",
      action: "View Details",
      path: "/member/membership",
    },
    {
      number: "02",
      title: "My Attendance",
      description: "Track your gym visits and attendance history.",
      action: "View History",
      path: "/member/attendance",
    },
    {
      number: "03",
      title: "My Payments",
      description: "Review your payment records and pending amounts.",
      action: "View Payments",
      path: "/member/payments",
    },
    {
      number: "04",
      title: "My Profile",
      description: "View and update your personal information.",
      action: "Manage Profile",
      path: "/member/profile",
    },
    {
      number: "05",
      title: "My Renewals",
      description: "Request membership renewal and track its status.",
      action: "Manage Renewals",
      path: "/member/renewals",
    },
  ];

  return (
    <div className="member-dashboard-page">

      {/* Welcome section */}
      <section className="member-dashboard-welcome">
        <div className="member-dashboard-welcome-text">
          <span className="member-dashboard-eyebrow">
            MEMBER OVERVIEW
          </span>

          <h1>Welcome, {dashboard.name || "Member"}!</h1>

          <p>
            Keep moving forward. Your fitness journey is worth it.
          </p>
        </div>

        <div className="member-dashboard-status">
          <span>MEMBERSHIP STATUS</span>
          <strong>
            {dashboard.membershipStatus || "Not assigned"}
          </strong>
        </div>
      </section>

      {/* Statistics */}
      <section className="member-dashboard-stats">
        {stats.map((stat) => (
          <div
            className="member-dashboard-stat-card"
            key={stat.number}
          >
            <div className="member-dashboard-stat-top">
              <span className="member-dashboard-stat-icon">
                {stat.icon}
              </span>
              <span className="member-dashboard-stat-number">
                {stat.number}
              </span>
            </div>

            <p>{stat.label}</p>
            <h2>{stat.value}</h2>
            <span className="member-dashboard-stat-description">
              {stat.description}
            </span>
          </div>
        ))}
      </section>

      {/* Account shortcuts */}
      <section className="member-dashboard-account">
        <div className="member-dashboard-section-heading">
          <span>YOUR ACCOUNT</span>
          <h2>Manage Your Membership</h2>
          <p>
            Everything you need to manage your fitness account,
            all in one place.
          </p>
        </div>

        <div className="member-dashboard-link-grid">
          {quickLinks.map((item) => (
            <Link
              key={item.number}
              to={item.path}
              className="member-dashboard-link-card"
            >
              <div className="member-dashboard-link-top">
                <span>{item.number}</span>
                <span className="member-dashboard-link-arrow">↗</span>
              </div>

              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <strong>{item.action} →</strong>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="member-dashboard-footer">
        <span>FITLIFE GYM MANAGEMENT SYSTEM</span>
        <span>BUILD STRENGTH. BUILD CONFIDENCE.</span>
      </footer>

    </div>
  );
}

export default MemberDashboard;
