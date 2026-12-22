
import { useEffect, useState } from "react";
import api from "../services/api";
import DashboardLayout from "../layouts/DashboardLayout";
const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

function Renewals() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [adminNote, setAdminNote] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [description, setDescription] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const fetchRenewals = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/renewals");
      setRequests(response.data.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load renewal requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRenewals();
  }, []);

  const handleReview = async (id, status) => {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      await api.patch(`/renewals/${id}/review`, {
        status,
        adminNote,
      });

      setSuccess(
        status === "Approved"
          ? "Renewal approved successfully."
          : "Renewal rejected successfully."
      );

      setSelectedRequest(null);
      setAdminNote("");

      await fetchRenewals();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to review renewal request."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handlePayment = async (request) => {
    try {
      const numericAmount = Number(amount);

      if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
        setError("Enter a valid payment amount.");
        return;
      }

      setActionLoading(true);
      setError("");
      setSuccess("");

      await api.post(`/renewals/${request._id}/payment`, {
        amount: numericAmount,
        paymentMethod,
        description:
          description ||
          `Membership renewal - ${request.requestedPlan}`,
      });

      setSuccess("Renewal payment recorded successfully.");

      setSelectedRequest(null);
      setAmount("");
      setDescription("");

      await fetchRenewals();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to record renewal payment."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const filteredRequests = requests.filter((request) => {
    if (filter === "All") return true;
    if (filter === "Pending") return request.status === "Pending";

    if (filter === "Awaiting Payment") {
      return (
        request.status === "Approved" &&
        request.paymentStatus === "Pending"
      );
    }

    if (filter === "Completed") {
      return request.paymentStatus === "Paid";
    }

    if (filter === "Rejected") {
      return request.status === "Rejected";
    }

    return true;
  });

  const pendingCount = requests.filter(
    (r) => r.status === "Pending"
  ).length;

  const awaitingPaymentCount = requests.filter(
    (r) =>
      r.status === "Approved" &&
      r.paymentStatus === "Pending"
  ).length;

  const completedCount = requests.filter(
    (r) => r.paymentStatus === "Paid"
  ).length;

  const getStatusClass = (status) => {
    if (status === "Approved" || status === "Paid") {
      return "renewal-status success";
    }

    if (status === "Rejected") {
      return "renewal-status danger";
    }

    return "renewal-status warning";
  };

  return (
    <DashboardLayout>
      <div className="renewals-page">
        <div className="renewals-header">
          <div>
            <span className="renewals-eyebrow">
              MEMBERSHIP MANAGEMENT
            </span>
            <h1>Renewal Management</h1>
            <p>
              Review membership renewal requests and manage payments.
            </p>
          </div>

          <button
            className="renewal-refresh-btn"
            onClick={fetchRenewals}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {error && (
          <div className="renewal-alert error">{error}</div>
        )}

        {success && (
          <div className="renewal-alert success">{success}</div>
        )}

        <div className="renewal-stats">
          <div className="renewal-stat-card">
            <span>Total Requests</span>
            <strong>{requests.length}</strong>
          </div>

          <div className="renewal-stat-card">
            <span>Pending Approval</span>
            <strong>{pendingCount}</strong>
          </div>

          <div className="renewal-stat-card">
            <span>Awaiting Payment</span>
            <strong>{awaitingPaymentCount}</strong>
          </div>

          <div className="renewal-stat-card">
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </div>

        <div className="renewal-content-card">
          <div className="renewal-toolbar">
            <div>
              <h2>Renewal Requests</h2>
              <p>Manage and track member renewals.</p>
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="renewal-filter"
            >
              <option>All</option>
              <option>Pending</option>
              <option>Awaiting Payment</option>
              <option>Completed</option>
              <option>Rejected</option>
            </select>
          </div>

          {loading ? (
            <div className="renewal-empty">
              Loading renewal requests...
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="renewal-empty">
              No renewal requests found.
            </div>
          ) : (
            <div className="renewal-table-wrapper">
              <table className="renewal-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Requested Plan</th>
                    <th>Request Date</th>
                    <th>Approval</th>
                    <th>Payment</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRequests.map((request) => (
                    <tr key={request._id}>
                      <td>
                        <strong>
                          {request.member?.name || "Unknown Member"}
                        </strong>
                        <small>
                          {request.member?.email || "—"}
                        </small>
                      </td>

                      <td>{request.requestedPlan}</td>

                      <td>{formatDate(request.requestDate)}</td>

                      <td>
                        <span className={getStatusClass(request.status)}>
                          {request.status}
                        </span>
                      </td>

                      <td>
                        <span
                          className={getStatusClass(
                            request.paymentStatus
                          )}
                        >
                          {request.paymentStatus}
                        </span>
                      </td>

                      <td>
                        {request.status === "Pending" && (
                          <button
                            className="renewal-action-btn"
                            onClick={() => {
                              setSelectedRequest({
                                ...request,
                                action: "review",
                              });
                              setAdminNote("");
                              setError("");
                            }}
                          >
                            Review
                          </button>
                        )}

                        {request.status === "Approved" &&
                          request.paymentStatus === "Pending" && (
                            <button
                              className="renewal-action-btn"
                              onClick={() => {
                                setSelectedRequest({
                                  ...request,
                                  action: "payment",
                                });
                                setAmount("");
                                setDescription("");
                                setError("");
                              }}
                            >
                              Record Payment
                            </button>
                          )}

                        {request.paymentStatus === "Paid" && (
                          <span className="renewal-complete-label">
                            Completed
                          </span>
                        )}

                        {request.status === "Rejected" && (
                          <span className="renewal-muted-label">
                            No action
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedRequest && (
          <div className="renewal-modal-overlay">
            <div className="renewal-modal">
              <button
                className="renewal-modal-close"
                onClick={() => setSelectedRequest(null)}
              >
                ×
              </button>

              <span className="renewals-eyebrow">
                {selectedRequest.action === "review"
                  ? "REQUEST REVIEW"
                  : "PAYMENT ENTRY"}
              </span>

              <h2>
                {selectedRequest.action === "review"
                  ? "Review Renewal"
                  : "Record Payment"}
              </h2>

              <div className="renewal-member-summary">
                <strong>
                  {selectedRequest.member?.name || "Unknown Member"}
                </strong>
                <span>
                  {selectedRequest.member?.email || "—"}
                </span>
                <span>
                  Requested Plan: {selectedRequest.requestedPlan}
                </span>
              </div>

              {selectedRequest.action === "review" ? (
                <>
                  <label>Admin Note</label>
                  <textarea
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="Enter an optional note..."
                    rows={3}
                  />

                  <div className="renewal-modal-actions">
                    <button
                      className="renewal-reject-btn"
                      disabled={actionLoading}
                      onClick={() =>
                        handleReview(selectedRequest._id, "Rejected")
                      }
                    >
                      Reject
                    </button>

                    <button
                      className="renewal-approve-btn"
                      disabled={actionLoading}
                      onClick={() =>
                        handleReview(selectedRequest._id, "Approved")
                      }
                    >
                      {actionLoading
                        ? "Please wait..."
                        : "Approve"}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <label>Payment Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                  />

                  <label>Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">
                      Bank Transfer
                    </option>
                  </select>

                  <label>Description</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional payment description"
                  />

                  <div className="renewal-modal-actions">
                    <button
                      className="renewal-cancel-btn"
                      onClick={() => setSelectedRequest(null)}
                      disabled={actionLoading}
                    >
                      Cancel
                    </button>

                    <button
                      className="renewal-approve-btn"
                      onClick={() => handlePayment(selectedRequest)}
                      disabled={actionLoading}
                    >
                      {actionLoading
                        ? "Processing..."
                        : "Confirm Payment"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Renewals;
