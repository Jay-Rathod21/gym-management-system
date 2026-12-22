
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";

function Home() {
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    expiredMembers: 0,
    pendingMembers: 0,
  });

  const [expiringMembers, setExpiringMembers] = useState([]);
  const [expiredMembers, setExpiredMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [error, setError] = useState("");
  const [alertsError, setAlertsError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setError("");
        const response = await api.get("/members/stats");
        setStats(response.data.stats || {});
      } catch (err) {
        setError("Unable to load dashboard statistics.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const fetchExpiryAlerts = async () => {
      try {
        setAlertsError("");

        const [expiringResponse, expiredResponse] = await Promise.all([
          api.get("/members/expiring"),
          api.get("/members/expired"),
        ]);

        setExpiringMembers(expiringResponse.data.members || []);
        setExpiredMembers(expiredResponse.data.members || []);
      } catch (err) {
        setAlertsError("Unable to load membership expiry alerts.");
        console.error(err);
      } finally {
        setAlertsLoading(false);
      }
    };

    fetchDashboardData();
    fetchExpiryAlerts();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const dashboardStats = [
    {
      title: "Total Members",
      value: stats.totalMembers ?? 0,
      icon: "♙",
      description: "Registered members",
      style: "total",
    },
    {
      title: "Active Members",
      value: stats.activeMembers ?? 0,
      icon: "✦",
      description: "Currently active",
      style: "active",
    },
    {
      title: "Expired Members",
      value: stats.expiredMembers ?? 0,
      icon: "◷",
      description: "Membership expired",
      style: "expired",
    },
    {
      title: "Pending Members",
      value: stats.pendingMembers ?? 0,
      icon: "▤",
      description: "Awaiting activation",
      style: "pending",
    },
  ];

  const quickAccess = [
    {
      title: "Members",
      description: "Manage member profiles and membership status.",
      icon: "♙",
      path: "/members",
    },
    {
      title: "Trainers",
      description: "Manage your gym trainers and their details.",
      icon: "✦",
      path: "/trainers",
    },
    {
      title: "Membership Plans",
      description: "View and manage available membership plans.",
      icon: "▤",
      path: "/membership",
    },
    {
      title: "Attendance",
      description: "Track daily member check-ins and check-outs.",
      icon: "◷",
      path: "/attendance",
    },
    {
      title: "Payments",
      description: "Manage payment records and transactions.",
      icon: "₹",
      path: "/payments",
    },
    {
      title: "Reports & Analytics",
      description: "Review gym performance and financial reports.",
      icon: "▥",
      path: "/reports",
    },
  ];

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <DashboardLayout>
      <div className="premium-dashboard">

        {/* Dashboard Welcome Banner */}
        <section className="dashboard-hero">
          <div className="dashboard-hero-content">
            <span className="dashboard-eyebrow">
              YOUR FITNESS BUSINESS AT A GLANCE
            </span>

            <h1>Welcome to FitLife.</h1>

            <p>
              Manage your gym, take care of your members,
              and keep everything running smoothly from one place.
            </p>

            <Link to="/members" className="dashboard-hero-button">
              Explore Members <span>→</span>
            </Link>
          </div>

          <div className="dashboard-hero-decoration">
            <div className="hero-decoration-circle">
              <span>F</span>
            </div>
            <div className="hero-decoration-caption">
              FITNESS · COMMUNITY · GROWTH
            </div>
          </div>

          <div className="dashboard-date">
            <span className="dashboard-date-dot"></span>
            {today}
          </div>
        </section>

        {/* Dashboard Statistics */}
        <section className="dashboard-stats-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">GYM PERFORMANCE</span>
              <h2>Your Members Overview</h2>
              <p>Keep track of your membership activity.</p>
            </div>
          </div>

          {error && <p className="error-message">{error}</p>}

          {loading ? (
            <div className="dashboard-loading">
              <div className="dashboard-loading-spinner"></div>
              <p>Loading your gym statistics...</p>
            </div>
          ) : (
            <div className="premium-stats-grid">
              {dashboardStats.map((item) => (
                <div
                  className={`premium-stat-card ${item.style}`}
                  key={item.title}
                >
                  <div className="premium-stat-top">
                    <span className="premium-stat-label">
                      {item.title}
                    </span>

                    <div className="premium-stat-icon">
                      {item.icon}
                    </div>
                  </div>

                  <h3 className="premium-stat-value">
                    {item.value}
                  </h3>

                  <p className="premium-stat-description">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Membership Expiry Alerts */}
        <section className="dashboard-quick-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">MEMBERSHIP MONITORING</span>
              <h2>Membership Expiry Alerts</h2>
              <p>Stay informed about upcoming and expired memberships.</p>
            </div>
          </div>

          {alertsError && (
            <p className="error-message">{alertsError}</p>
          )}

          {alertsLoading ? (
            <div className="dashboard-loading">
              <div className="dashboard-loading-spinner"></div>
              <p>Loading membership alerts...</p>
            </div>
          ) : (
            <div className="dashboard-module-grid">

              {/* Expiring Soon */}
              <div className="dashboard-module-card">
                <div className="dashboard-module-icon">◷</div>

                <h3>
                  Expiring Soon ({expiringMembers.length})
                </h3>

                <p>
                  Memberships ending within the next 7 days.
                </p>

                {expiringMembers.length === 0 ? (
                  <p>No upcoming membership expiries.</p>
                ) : (
                  <div>
                    {expiringMembers.map((member) => (
                      <div
                        key={member._id}
                        className="membership-alert-item"
                      >
                        <strong>{member.name}</strong>
                        <p>{member.membershipType}</p>
                        <p>
                          Expires: {formatDate(member.membershipEndDate)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <Link
                  to="/members"
                  className="dashboard-module-link"
                >
                  View Members <span>→</span>
                </Link>
              </div>

              {/* Already Expired */}
              <div className="dashboard-module-card">
                <div className="dashboard-module-icon">!</div>

                <h3>
                  Expired Memberships ({expiredMembers.length})
                </h3>

                <p>
                  Members whose membership expiry date has passed.
                </p>

                {expiredMembers.length === 0 ? (
                  <p>No expired memberships.</p>
                ) : (
                  <div>
                    {expiredMembers.map((member) => (
                      <div
                        key={member._id}
                        className="membership-alert-item"
                      >
                        <strong>{member.name}</strong>
                        <p>{member.membershipType}</p>
                        <p>
                          Expired: {formatDate(member.membershipEndDate)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <Link
                  to="/members"
                  className="dashboard-module-link"
                >
                  Manage Members <span>→</span>
                </Link>
              </div>

            </div>
          )}
        </section>

        {/* Quick Access */}
        <section className="dashboard-quick-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">MANAGE YOUR GYM</span>
              <h2>Quick Access</h2>
              <p>Everything you need, just one click away.</p>
            </div>
          </div>

          <div className="dashboard-module-grid">
            {quickAccess.map((item) => (
              <Link
                to={item.path}
                className="dashboard-module-card"
                key={item.title}
              >
                <div className="dashboard-module-icon">
                  {item.icon}
                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                <span className="dashboard-module-link">
                  Open module <span>→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Gym Overview */}
        <section className="dashboard-overview-card">
          <div className="dashboard-overview-heading">
            <div>
              <span className="dashboard-eyebrow">ABOUT YOUR WORKSPACE</span>
              <h2>Everything in one place.</h2>
            </div>

            <div className="dashboard-overview-mark">F</div>
          </div>

          <p>
            FitLife brings your everyday gym operations together.
            From managing memberships and trainers to tracking attendance,
            collecting payments, and reviewing reports, you can manage
            your fitness business through one organized workspace.
          </p>

          <div className="dashboard-feature-list">
            <span><b>✓</b> Member Management</span>
            <span><b>✓</b> Trainer Management</span>
            <span><b>✓</b> Membership Plans</span>
            <span><b>✓</b> Attendance Tracking</span>
            <span><b>✓</b> Payment Management</span>
            <span><b>✓</b> Reports & Analytics</span>
          </div>
        </section>

      </div>
    </DashboardLayout>
  );
}

export default Home;
