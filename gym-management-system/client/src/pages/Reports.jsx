
import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";

function Reports() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchReports = async (showSuccess = false) => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await api.get("/reports/overview");
      setOverview(response.data.overview);

      if (showSuccess) {
        setMessage("Reports refreshed successfully!");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const formatNumber = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN")}`;

  if (loading && !overview) {
    return (
      <DashboardLayout>
        <div className="premium-reports-loading">
          <div className="dashboard-loading-spinner"></div>
          <h2>Preparing your reports</h2>
          <p>Please wait while we calculate your gym statistics.</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error && !overview) {
    return (
      <DashboardLayout>
        <div className="premium-reports">
          <div className="reports-heading">
            <span className="dashboard-eyebrow">GYM PERFORMANCE</span>
            <h1>Reports & Analytics</h1>
            <p>Understand your gym's overall performance.</p>
          </div>

          <div className="error-message">{error}</div>

          <button
            className="reports-refresh-button"
            onClick={() => fetchReports()}
          >
            Try Again
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const memberStats = [
    {
      label: "Total Members",
      value: overview.totalMembers,
      icon: "♙",
      style: "total",
    },
    {
      label: "Active Members",
      value: overview.activeMembers,
      icon: "✦",
      style: "active",
    },
    {
      label: "Expired Members",
      value: overview.expiredMembers,
      icon: "◷",
      style: "expired",
    },
    {
      label: "Pending Members",
      value: overview.pendingMembers,
      icon: "▤",
      style: "pending",
    },
  ];

  const trainerStats = [
    {
      label: "Total Trainers",
      value: overview.totalTrainers,
    },
    {
      label: "Active Trainers",
      value: overview.activeTrainers,
    },
  ];

  const attendanceStats = [
    {
      label: "Total Attendance Records",
      value: overview.totalAttendance,
    },
  ];

  const financialStats = [
    {
      label: "Total Payments",
      value: formatNumber(overview.totalPayments),
    },
    {
      label: "Total Revenue",
      value: formatCurrency(overview.totalRevenue),
    },
    {
      label: "Pending Revenue",
      value: formatCurrency(overview.pendingRevenue),
    },
  ];

  const totalMembers = Number(overview.totalMembers || 0);

  const memberChart = [
    {
      label: "Active Members",
      value: Number(overview.activeMembers || 0),
      color: "active",
    },
    {
      label: "Expired Members",
      value: Number(overview.expiredMembers || 0),
      color: "expired",
    },
    {
      label: "Pending Members",
      value: Number(overview.pendingMembers || 0),
      color: "pending",
    },
  ];

  const paidRevenue = Number(overview.totalRevenue || 0);
  const pendingRevenue = Number(overview.pendingRevenue || 0);
  const totalRevenueAmount = paidRevenue + pendingRevenue;

  const revenueChart = [
    {
      label: "Collected Revenue",
      value: paidRevenue,
      color: "collected",
    },
    {
      label: "Pending Revenue",
      value: pendingRevenue,
      color: "pending",
    },
  ];

  const renderPercentage = (value, total) => {
    if (!total || total <= 0) return 0;
    return Math.min((value / total) * 100, 100);
  };

  const renderStatCards = (stats) =>
    stats.map((stat) => (
      <div className="premium-report-stat" key={stat.label}>
        <span>{stat.label}</span>
        <h3>{stat.value}</h3>
      </div>
    ));

  return (
    <DashboardLayout>
      <div className="premium-reports">

        {/* Page Heading */}
        <div className="reports-heading">
          <div>
            <span className="dashboard-eyebrow">
              BUSINESS INTELLIGENCE
            </span>
            <h1>Reports & Analytics</h1>
            <p>
              A clear picture of your gym's performance and growth.
            </p>
          </div>

          <button
            className="reports-refresh-button"
            onClick={() => fetchReports(true)}
            disabled={loading}
          >
            <span>{loading ? "↻" : "⟳"}</span>
            {loading ? "Refreshing..." : "Refresh Reports"}
          </button>
        </div>

        {message && (
          <div className="success-message">{message}</div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        {/* Financial Highlight */}
        <section className="reports-highlight">
          <div>
            <span className="reports-highlight-label">
              TOTAL REVENUE COLLECTED
            </span>

            <h2>{formatCurrency(overview.totalRevenue)}</h2>

            <p>
              Revenue from recorded paid transactions.
            </p>
          </div>

          <div className="reports-highlight-icon">₹</div>
        </section>

        {/* Member Statistics */}
        <section className="reports-block">
          <div className="reports-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                MEMBERSHIP OVERVIEW
              </span>
              <h2>Member Statistics</h2>
            </div>
          </div>

          <div className="premium-report-grid">
            {memberStats.map((stat) => (
              <div
                className={`premium-report-card ${stat.style}`}
                key={stat.label}
              >
                <div className="premium-report-card-top">
                  <span>{stat.label}</span>
                  <div className="premium-report-icon">
                    {stat.icon}
                  </div>
                </div>

                <h3>{formatNumber(stat.value)}</h3>
              </div>
            ))}
          </div>
        </section>

        {/* Charts */}
        <section className="reports-charts-grid">

          {/* Membership Chart */}
          <div className="reports-chart-card">
            <div className="reports-chart-heading">
              <div>
                <span className="dashboard-eyebrow">
                  MEMBERSHIP BREAKDOWN
                </span>
                <h2>Member Status</h2>
              </div>

              <span className="reports-chart-total">
                {formatNumber(totalMembers)} Total
              </span>
            </div>

            <div className="reports-bars">
              {memberChart.map((item) => (
                <div className="reports-bar-item" key={item.label}>
                  <div className="reports-bar-info">
                    <span>{item.label}</span>
                    <strong>{formatNumber(item.value)}</strong>
                  </div>

                  <div className="reports-bar-track">
                    <div
                      className={`reports-bar-fill ${item.color}`}
                      style={{
                        width: `${renderPercentage(
                          item.value,
                          totalMembers
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            <p className="reports-chart-note">
              Membership status distribution based on your registered members.
            </p>
          </div>

          {/* Revenue Chart */}
          <div className="reports-chart-card">
            <div className="reports-chart-heading">
              <div>
                <span className="dashboard-eyebrow">
                  PAYMENT OVERVIEW
                </span>
                <h2>Revenue Breakdown</h2>
              </div>

              <span className="reports-chart-total">
                {formatCurrency(totalRevenueAmount)}
              </span>
            </div>

            <div className="reports-bars">
              {revenueChart.map((item) => (
                <div className="reports-bar-item" key={item.label}>
                  <div className="reports-bar-info">
                    <span>{item.label}</span>
                    <strong>{formatCurrency(item.value)}</strong>
                  </div>

                  <div className="reports-bar-track">
                    <div
                      className={`reports-bar-fill ${item.color}`}
                      style={{
                        width: `${renderPercentage(
                          item.value,
                          totalRevenueAmount
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="reports-revenue-summary">
              <div>
                <span>Collected</span>
                <strong>{formatCurrency(paidRevenue)}</strong>
              </div>

              <div>
                <span>Pending</span>
                <strong>{formatCurrency(pendingRevenue)}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* Financial Reports */}
        <section className="reports-block">
          <div className="reports-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                FINANCIAL PERFORMANCE
              </span>
              <h2>Financial Reports</h2>
            </div>
          </div>

          <div className="premium-report-grid financial-grid">
            {renderStatCards(financialStats)}
          </div>
        </section>

        {/* Trainer and Attendance */}
        <section className="reports-bottom-grid">
          <div className="reports-chart-card">
            <span className="dashboard-eyebrow">
              YOUR FITNESS TEAM
            </span>
            <h2>Trainer Reports</h2>

            <div className="reports-simple-stats">
              {trainerStats.map((stat) => (
                <div key={stat.label}>
                  <span>{stat.label}</span>
                  <strong>{formatNumber(stat.value)}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="reports-chart-card">
            <span className="dashboard-eyebrow">
              DAILY GYM ACTIVITY
            </span>
            <h2>Attendance Reports</h2>

            <div className="reports-attendance-total">
              <span>Total Attendance Records</span>
              <strong>
                {formatNumber(overview.totalAttendance)}
              </strong>
            </div>

            <p className="reports-chart-note">
              Total attendance records stored in your gym system.
            </p>
          </div>
        </section>

        <div className="reports-footer">
          <span>FITLIFE · GYM MANAGEMENT SYSTEM</span>
          <span>REPORTS & ANALYTICS</span>
        </div>

      </div>
    </DashboardLayout>
  );
}

export default Reports;
