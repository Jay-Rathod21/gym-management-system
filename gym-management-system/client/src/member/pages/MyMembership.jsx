
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../MemberAuth.css";

function MyMembership() {
  const navigate = useNavigate();

  const [membership, setMembership] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMembership = async () => {
      try {
        const response = await api.get("/member-portal/membership");
        setMembership(response.data.membership);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load membership information."
        );

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/member-login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMembership();
  }, [navigate]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // Calculate remaining days using calendar dates
  const getRemainingDays = (endDate) => {
    if (!endDate) return null;

    const expiry = new Date(endDate);

    if (Number.isNaN(expiry.getTime())) {
      return null;
    }

    const today = new Date();
    const todayDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const expiryDate = new Date(
      expiry.getFullYear(),
      expiry.getMonth(),
      expiry.getDate()
    );

    return Math.round(
      (expiryDate - todayDate) / (1000 * 60 * 60 * 24)
    );
  };

  const getDuration = (type) => {
    const durations = {
      Monthly: "1 Month",
      Quarterly: "3 Months",
      "Half-Yearly": "6 Months",
      Yearly: "12 Months",
    };

    return durations[type] || "Not available";
  };

  const remainingDays = getRemainingDays(
    membership?.membershipEndDate
  );

  const startDate = membership?.membershipStartDate ||
    membership?.joiningDate;

  // Derive the displayed status from membership dates when available
  const getMembershipStatus = () => {
    if (!membership) return "";

    if (membership.membershipStartDate) {
      const start = new Date(membership.membershipStartDate);
      const today = new Date();

      start.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);

      if (start > today) return "Pending";
    }

    if (remainingDays !== null && remainingDays < 0) {
      return "Expired";
    }

    return membership.membershipStatus || "";
  };

  const status = getMembershipStatus();

  const showExpiryWarning =
    status === "Active" &&
    remainingDays !== null &&
    remainingDays >= 0 &&
    remainingDays <= 7;

  const showExpiredWarning = status === "Expired";

  return (
    <div className="member-dashboard-page">
      <header className="member-dashboard-header">
        <Link to="/member/dashboard" className="member-dashboard-brand">
          <span>F</span> FITLIFE
        </Link>

        <div className="member-dashboard-header-actions">
          <Link
            to="/member/dashboard"
            className="member-membership-back"
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      <main className="member-dashboard-content">
        <section className="member-membership-heading">
          <span className="member-dashboard-eyebrow">
            MEMBER PORTAL
          </span>

          <h1>My Membership</h1>

          <p>
            View your current gym membership information,
            expiry date, and renewal status.
          </p>
        </section>

        {loading ? (
          <div className="member-dashboard-loading">
            Loading membership details...
          </div>
        ) : error ? (
          <div className="member-membership-message member-membership-error">
            {error}
          </div>
        ) : membership ? (
          <>
            {/* Membership expiry warning */}
            {showExpiryWarning && (
              <section className="member-membership-note">
                <span>MEMBERSHIP RENEWAL REMINDER</span>

                <h3>
                  {remainingDays === 0
                    ? "Your membership expires today!"
                    : `Your membership expires in ${remainingDays} ${
                        remainingDays === 1 ? "day" : "days"
                      }!`}
                </h3>

                <p>
                  Please contact the gym administration to renew
                  your membership and continue your fitness journey.
                </p>
              </section>
            )}

            {/* Expired membership warning */}
            {showExpiredWarning && (
              <section className="member-membership-note">
                <span>MEMBERSHIP EXPIRED</span>

                <h3>Your membership has expired.</h3>

                <p>
                  Contact the gym administration to discuss renewal
                  and reactivate your membership.
                </p>
              </section>
            )}

            {/* Main membership card */}
            <section className="member-membership-card">
              <div className="member-membership-card-top">
                <div>
                  <span>YOUR CURRENT PLAN</span>
                  <h2>{membership.membershipType}</h2>
                </div>

                <span
                  className={`member-membership-status ${
                    status.toLowerCase()
                  }`}
                >
                  {status}
                </span>
              </div>

              <div className="member-membership-divider" />

              <div className="member-membership-details">
                <div>
                  <span>Membership Type</span>
                  <strong>{membership.membershipType}</strong>
                </div>

                <div>
                  <span>Plan Duration</span>
                  <strong>
                    {getDuration(membership.membershipType)}
                  </strong>
                </div>

                <div>
                  <span>Membership Status</span>
                  <strong>{status}</strong>
                </div>

                <div>
                  <span>Membership Start Date</span>
                  <strong>{formatDate(startDate)}</strong>
                </div>

                <div>
                  <span>Membership Expiry Date</span>
                  <strong>
                    {formatDate(membership.membershipEndDate)}
                  </strong>
                </div>

                <div>
                  <span>Joining Date</span>
                  <strong>{formatDate(membership.joiningDate)}</strong>
                </div>
              </div>

              {/* Remaining days */}
              {remainingDays !== null && (
                <>
                  <div className="member-membership-divider" />

                  <div className="member-membership-details">
                    <div>
                      <span>Membership Validity</span>

                      <strong>
                        {remainingDays < 0
                          ? `${Math.abs(remainingDays)} ${
                              Math.abs(remainingDays) === 1
                                ? "day"
                                : "days"
                            } overdue`
                          : remainingDays === 0
                          ? "Expires today"
                          : `${remainingDays} ${
                              remainingDays === 1 ? "day" : "days"
                            } remaining`}
                      </strong>
                    </div>
                  </div>
                </>
              )}
            </section>

            {/* Membership information */}
            <section className="member-membership-note">
              <span>FITLIFE MEMBERSHIP</span>

              <h3>Stay consistent. Keep progressing.</h3>

              <p>
                For membership renewal, plan changes, or assistance,
                please contact the gym administration.
              </p>
            </section>
          </>
        ) : (
          <div className="member-membership-message">
            Membership information is unavailable.
          </div>
        )}
      </main>
    </div>
  );
}

export default MyMembership;
