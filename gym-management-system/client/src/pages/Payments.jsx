import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    member: "",
    amount: "",
    paymentDate: new Date().toISOString().split("T")[0],
    paymentMethod: "Cash",
    status: "Paid",
    description: "",
  });

  // Fetch payments and members
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [paymentsResponse, membersResponse] = await Promise.all([
        api.get("/payments"),
        api.get("/members"),
      ]);

      setPayments(paymentsResponse.data.payments || []);
      setMembers(membersResponse.data.members || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load payment data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Format currency
  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      member: "",
      amount: "",
      paymentDate: new Date().toISOString().split("T")[0],
      paymentMethod: "Cash",
      status: "Paid",
      description: "",
    });

    setEditingId(null);
  };

  // Add or update payment
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.member) {
      setError("Please select a member.");
      return;
    }

    const amount = Number(formData.amount);

    if (formData.amount === "" || !Number.isFinite(amount) || amount <= 0) {
      setError("Payment amount must be greater than zero.");
      return;
    }

    if (!formData.paymentDate) {
      setError("Please select a payment date.");
      return;
    }

    const selectedDate = new Date(`${formData.paymentDate}T00:00:00`);

    if (Number.isNaN(selectedDate.getTime())) {
      setError("Please enter a valid payment date.");
      return;
    }

    if (selectedDate > new Date(new Date().toDateString())) {
      setError("Payment date cannot be in the future.");
      return;
    }

    const validMethods = ["Cash", "UPI", "Card", "Bank Transfer"];

    if (!validMethods.includes(formData.paymentMethod)) {
      setError("Please select a valid payment method.");
      return;
    }

    if (!["Paid", "Pending"].includes(formData.status)) {
      setError("Please select a valid payment status.");
      return;
    }

    try {
      const paymentData = {
        ...formData,
        amount,
        description: formData.description.trim(),
      };

      if (editingId) {
        const response = await api.put(`/payments/${editingId}`, paymentData);

        setSuccess(response.data.message || "Payment updated successfully!");
      } else {
        const response = await api.post("/payments", paymentData);

        setSuccess(response.data.message || "Payment added successfully!");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save payment.");
    }
  };

  // Edit payment
  const handleEdit = (payment) => {
    setError("");
    setSuccess("");

    setEditingId(payment._id);

    setFormData({
      member: payment.member?._id || "",
      amount: String(payment.amount),
      paymentDate: new Date(payment.paymentDate).toISOString().split("T")[0],
      paymentMethod: payment.paymentMethod,
      status: payment.status,
      description: payment.description || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete payment
  const handleDelete = async (paymentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this payment?",
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await api.delete(`/payments/${paymentId}`);

      setSuccess(response.data.message || "Payment deleted successfully!");

      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete payment.");
    }
  };

  // Search payment records
  const filteredPayments = payments.filter((payment) => {
    const memberName = payment.member?.name || "";
    const memberEmail = payment.member?.email || "";
    const description = payment.description || "";
    const searchText = search.toLowerCase().trim();

    return (
      memberName.toLowerCase().includes(searchText) ||
      memberEmail.toLowerCase().includes(searchText) ||
      description.toLowerCase().includes(searchText)
    );
  });

  // Calculate payment totals
  const totalPaid = payments
    .filter((payment) => payment.status === "Paid")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  const totalPending = payments
    .filter((payment) => payment.status === "Pending")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  const paidCount = payments.filter(
    (payment) => payment.status === "Paid",
  ).length;

  const pendingCount = payments.filter(
    (payment) => payment.status === "Pending",
  ).length;

  // Format payment date
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <DashboardLayout>
      <div className="premium-payments">
        {/* Page Header */}
        <div className="premium-payments-header">
          <div>
            <span className="premium-payments-eyebrow">
              FINANCIAL MANAGEMENT
            </span>
            <h1>Payment Management</h1>
            <p>Manage gym membership payments and transaction records.</p>
          </div>

          <div className="premium-payments-header-icon">₹</div>
        </div>

        {/* Success and Error Messages */}
        {success && (
          <div className="premium-payments-alert success">
            <span>✓</span>
            {success}
          </div>
        )}

        {error && (
          <div className="premium-payments-alert error">
            <span>!</span>
            {error}
          </div>
        )}

        {/* Payment Statistics */}
        <div className="premium-payments-stats">
          <div className="premium-payments-stat-card">
            <div className="premium-payments-stat-top">
              <span className="premium-payments-stat-label">
                TOTAL TRANSACTIONS
              </span>
              <span className="premium-payments-stat-icon">▤</span>
            </div>
            <h2>{payments.length}</h2>
            <p>All recorded payments</p>
          </div>

          <div className="premium-payments-stat-card">
            <div className="premium-payments-stat-top">
              <span className="premium-payments-stat-label">
                TOTAL COLLECTED
              </span>
              <span className="premium-payments-stat-icon">₹</span>
            </div>
            <h2>₹{formatPrice(totalPaid)}</h2>
            <p>{paidCount} successful payments</p>
          </div>

          <div className="premium-payments-stat-card">
            <div className="premium-payments-stat-top">
              <span className="premium-payments-stat-label">
                PENDING AMOUNT
              </span>
              <span className="premium-payments-stat-icon">◷</span>
            </div>
            <h2>₹{formatPrice(totalPending)}</h2>
            <p>{pendingCount} pending payments</p>
          </div>

          <div className="premium-payments-stat-card">
            <div className="premium-payments-stat-top">
              <span className="premium-payments-stat-label">
                PAID TRANSACTIONS
              </span>
              <span className="premium-payments-stat-icon">✓</span>
            </div>
            <h2>{paidCount}</h2>
            <p>Successfully recorded payments</p>
          </div>
        </div>

        {/* Payment Form */}
        <section className="premium-payments-section">
          <div className="premium-payments-section-heading">
            <div>
              <span className="premium-payments-eyebrow">
                {editingId ? "UPDATE TRANSACTION" : "NEW TRANSACTION"}
              </span>
              <h2>{editingId ? "Edit Payment" : "Add New Payment"}</h2>
              <p>Enter the member and payment details below.</p>
            </div>

            <div className="premium-payments-heading-icon">＋</div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="premium-payments-form-grid">
              <div className="premium-payments-field">
                <label htmlFor="payment-member">Member</label>
                <select
                  id="payment-member"
                  name="member"
                  value={formData.member}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Member</option>

                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name} ({member.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="premium-payments-field">
                <label htmlFor="payment-amount">Amount (₹)</label>
                <input
                  id="payment-amount"
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  placeholder="Enter payment amount"
                  required
                />
              </div>

              <div className="premium-payments-field">
                <label htmlFor="payment-date">Payment Date</label>
                <input
                  id="payment-date"
                  type="date"
                  name="paymentDate"
                  value={formData.paymentDate}
                  onChange={handleChange}
                  max={new Date().toLocaleDateString("en-CA")}
                  required
                />
              </div>

              <div className="premium-payments-field">
                <label htmlFor="payment-method">Payment Method</label>
                <select
                  id="payment-method"
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                  required
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div className="premium-payments-field">
                <label htmlFor="payment-status">Payment Status</label>
                <select
                  id="payment-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div className="premium-payments-field">
                <label htmlFor="payment-description">Description</label>
                <input
                  id="payment-description"
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="e.g. Monthly membership fee"
                />
              </div>
            </div>

            <div className="premium-payments-form-actions">
              <button type="submit" className="premium-payments-primary-btn">
                {editingId ? "Save Changes" : "Add Payment"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="premium-payments-cancel-btn"
                  onClick={() => {
                    resetForm();
                    setError("");
                    setSuccess("");
                  }}
                >
                  Cancel Editing
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Payment Records */}
        <section className="premium-payments-section">
          <div className="premium-payments-records-heading">
            <div>
              <span className="premium-payments-eyebrow">
                TRANSACTION HISTORY
              </span>
              <h2>Payment Records</h2>
              <p>View, search, edit and delete payment records.</p>
            </div>

            <input
              type="text"
              className="premium-payments-search"
              placeholder="Search member or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="premium-payments-loading">
              <div className="premium-payments-loader" />
              <p>Loading payment records...</p>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="premium-payments-empty">
              <div className="premium-payments-empty-icon">₹</div>
              <h3>No payment records found</h3>
              <p>
                {search
                  ? "Try another member name, email or description."
                  : "Payment records will appear here after you add a payment."}
              </p>
            </div>
          ) : (
            <div className="premium-payments-table-wrapper">
              <table className="premium-payments-table">
                <thead>
                  <tr>
                    <th>MEMBER</th>
                    <th>AMOUNT</th>
                    <th>DATE</th>
                    <th>METHOD</th>
                    <th>STATUS</th>
                    <th>DESCRIPTION</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPayments.map((payment) => (
                    <tr key={payment._id}>
                      <td>
                        <div className="premium-payments-table-member">
                          <div className="premium-payments-avatar">
                            {(payment.member?.name || "M")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>{payment.member?.name || "Unknown"}</strong>
                            <span>{payment.member?.email || "-"}</span>
                          </div>
                        </div>
                      </td>

                      <td className="premium-payments-amount">
                        ₹{formatPrice(payment.amount)}
                      </td>

                      <td>{formatDate(payment.paymentDate)}</td>

                      <td>
                        <span className="premium-payments-method">
                          {payment.paymentMethod}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`premium-payments-status ${
                            payment.status === "Paid" ? "paid" : "pending"
                          }`}
                        >
                          <span />
                          {payment.status}
                        </span>
                      </td>

                      <td className="premium-payments-description">
                        {payment.description || "-"}
                      </td>

                      <td>
                        <div className="premium-payments-actions">
                          <button
                            type="button"
                            className="premium-payments-edit-btn"
                            onClick={() => handleEdit(payment)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="premium-payments-delete-btn"
                            onClick={() => handleDelete(payment._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

export default Payments;
