
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../MemberAuth.css";

function MyRenewals() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState("Monthly");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const plans = [
    { name: "Monthly", duration: "1 Month" },
    { name: "Quarterly", duration: "3 Months" },
    { name: "Half-Yearly", duration: "6 Months" },
    { name: "Yearly", duration: "12 Months" },
  ];

  const fetchRequests = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/renewals/my-requests");
      const data = response.data;

      const renewalRequests =
        data.renewalRequests || data.requests || [];

      setRequests(
        Array.isArray(renewalRequests) ? renewalRequests : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your renewal requests."
      );

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/member-login");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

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

  const getStatusClass = (status) => {
    const value = (status || "").toLowerCase();

    if (value === "approved" || value === "paid") {
      return "success";
    }

    if (value === "rejected") {
      return "danger";
    }

    return "warning";
  };

  const hasPendingRequest = requests.some(
    (request) =>
      request.status === "Pending" ||
      (request.status === "Approved" &&
        request.paymentStatus === "Pending")
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (hasPendingRequest) {
      setError(
        "You already have a pending renewal request or an approved request awaiting payment."
      );
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await api.post("/renewals", {
        requestedPlan: selectedPlan,
      });

      setSuccess(
        "Your renewal request has been submitted successfully."
      );

      await fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your renewal request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderRequestMessage = (request) => {
    if (
      request.status === "Approved" &&
      request.paymentStatus === "Paid"
    ) {
      return (
        <div className="member-renewal-paid-note">
          Your renewal request has been approved and payment has
          been completed successfully.
        </div>
      );
    }

    if (
      request.status === "Approved" &&
      request.paymentStatus === "Pending"
    ) {
      return (
        <div className="member-renewal-pending-note">
          {request.adminNote ||
            "Your renewal request has been approved."}
          <p>
            Please contact the gym administration to complete
            your payment.
          </p>
        </div>
      );
    }

    if (request.status === "Rejected") {
      return (
        <div className="member-renewal-rejected-note">
          {request.adminNote ||
            "Your renewal request was not approved."}
          <p>
            Please contact the gym administration if you need
            further information.
          </p>
        </div>
      );
    }

    if (request.status === "Pending") {
      return (
        <div className="member-renewal-pending-note">
          Your renewal request is awaiting administration review.
          You will be able to see the approval decision here.
        </div>
      );
    }

    return null;
  };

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

          <h1>My Renewals</h1>

          <p>
            Request a membership renewal and keep track of your
            renewal history and approval status.
          </p>
        </section>

        {error && (
          <div className="member-renewal-message error">
            {error}
          </div>
        )}

        {success && (
          <div className="member-renewal-message success">
            {success}
          </div>
        )}

        <section className="member-renewal-form-card">
          <div className="member-renewal-section-heading">
            <span>CONTINUE YOUR FITNESS JOURNEY</span>
            <h2>Request Membership Renewal</h2>
            <p>
              Select your preferred membership plan and submit
              your request for administration approval.
            </p>
          </div>

          {hasPendingRequest ? (
            <div className="member-renewal-pending-note">
              <strong>Renewal request already in progress</strong>
              <p>
                You currently have a pending request or an approved
                request awaiting payment. Please wait for the current
                request to be completed before submitting another.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label
                className="member-renewal-label"
                htmlFor="renewalPlan"
              >
                Select Membership Plan
              </label>

              <select
                id="renewalPlan"
                className="member-renewal-select"
                value={selectedPlan}
                onChange={(event) =>
                  setSelectedPlan(event.target.value)
                }
                disabled={submitting}
              >
                {plans.map((plan) => (
                  <option key={plan.name} value={plan.name}>
                    {plan.name} - {plan.duration}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="member-renewal-submit"
                disabled={submitting}
              >
                {submitting
                  ? "Submitting Request..."
                  : "Submit Renewal Request"}
              </button>
            </form>
          )}
        </section>

        <section className="member-renewal-history">
          <div className="member-renewal-section-heading">
            <span>YOUR ACTIVITY</span>
            <h2>Renewal History</h2>
            <p>
              Review your previous requests and their current status.
            </p>
          </div>

          {loading ? (
            <div className="member-dashboard-loading">
              Loading renewal history...
            </div>
          ) : requests.length === 0 ? (
            <div className="member-renewal-empty">
              <h3>No renewal requests yet</h3>
              <p>
                Your submitted membership renewal requests will
                appear here.
              </p>
            </div>
          ) : (
            <div className="member-renewal-list">
              {requests.map((request) => {
                const payment =
                  request.payment &&
                  typeof request.payment === "object"
                    ? request.payment
                    : null;

                return (
                  <article
                    className="member-renewal-card"
                    key={request._id}
                  >
                    <div className="member-renewal-card-top">
                      <div>
                        <span className="member-renewal-plan-label">
                          REQUESTED MEMBERSHIP PLAN
                        </span>

                        <h3>{request.requestedPlan}</h3>

                        <p>
                          Requested on{" "}
                          {formatDate(request.requestDate)}
                        </p>
                      </div>

                      <span
                        className={`member-renewal-status ${getStatusClass(
                          request.status
                        )}`}
                      >
                        {request.status || "Pending"}
                      </span>
                    </div>

                    <div className="member-renewal-card-divider" />

                    <div className="member-renewal-card-details">
                      <div>
                        <span>Payment Status</span>
                        <strong
                          className={`member-renewal-status ${getStatusClass(
                            request.paymentStatus
                          )}`}
                        >
                          {request.paymentStatus || "Pending"}
                        </strong>
                      </div>

                      <div>
                        <span>Review Date</span>
                        <strong>
                          {formatDate(request.reviewedAt)}
                        </strong>
                      </div>
                    </div>

                    {payment && (
                      <div className="member-renewal-card-details">
                        <div>
                          <span>Payment Date</span>
                          <strong>
                            {formatDate(payment.paymentDate)}
                          </strong>
                        </div>

                        <div>
                          <span>Payment Method</span>
                          <strong>
                            {payment.paymentMethod || "Not available"}
                          </strong>
                        </div>
                      </div>
                    )}

                    {request.adminNote &&
                      !(
                        request.status === "Approved" &&
                        request.paymentStatus === "Paid"
                      ) && (
                        <div className="member-renewal-admin-note">
                          <span>ADMIN NOTE</span>
                          <p>{request.adminNote}</p>
                        </div>
                      )}

                    {renderRequestMessage(request)}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default MyRenewals;
