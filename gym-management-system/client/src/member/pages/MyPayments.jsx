import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../MemberAuth.css";

function MyPayments() {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await api.get("/member-portal/payments");
        setPayments(response.data.payments || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load payment history.",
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

    fetchPayments();
  }, [navigate]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const totalPaid = payments
    .filter((payment) => payment.status === "Paid")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  const totalPending = payments
    .filter((payment) => payment.status === "Pending")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  const paidCount = payments.filter(
    (payment) => payment.status === "Paid",
  ).length;

  return (
    <div className="member-dashboard-page">
      <header className="member-dashboard-header">
        <Link to="/member/dashboard" className="member-dashboard-brand">
          <span>F</span> FITLIFE
        </Link>

        <div className="member-dashboard-header-actions">
          <Link to="/member/dashboard" className="member-membership-back">
            ← Dashboard
          </Link>
        </div>
      </header>

      <main className="member-dashboard-content">
        <section className="member-membership-heading">
          <span className="member-dashboard-eyebrow">MEMBER PORTAL</span>
          <h1>My Payments</h1>
          <p>View your gym payment records and track outstanding amounts.</p>
        </section>

        {loading ? (
          <div className="member-dashboard-loading">
            Loading payment history...
          </div>
        ) : error ? (
          <div className="member-membership-message member-membership-error">
            {error}
          </div>
        ) : (
          <>
            <section className="member-payment-summary">
              <div className="member-payment-summary-card">
                <span>Total Paid</span>
                <strong>{formatCurrency(totalPaid)}</strong>
                <small>{paidCount} successful payments</small>
              </div>

              <div className="member-payment-summary-card">
                <span>Pending Amount</span>
                <strong>{formatCurrency(totalPending)}</strong>
                <small>Outstanding payments</small>
              </div>

              <div className="member-payment-summary-card">
                <span>Total Records</span>
                <strong>{payments.length}</strong>
                <small>Payment transactions</small>
              </div>
            </section>

            <section className="member-payment-history">
              <div className="member-payment-history-heading">
                <div>
                  <span>YOUR TRANSACTIONS</span>
                  <h2>Payment History</h2>
                </div>

                <span className="member-attendance-record-count">
                  {payments.length} Records
                </span>
              </div>

              {payments.length === 0 ? (
                <div className="member-attendance-empty">
                  <span>₹</span>
                  <h3>No payment records yet</h3>
                  <p>
                    Your gym payment history will appear here once a payment is
                    recorded by the administration.
                  </p>
                </div>
              ) : (
                <div className="member-attendance-table-wrapper">
                  <table className="member-attendance-table">
                    <thead>
                      <tr>
                        <th>Payment Date</th>
                        <th>Description</th>
                        <th>Method</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {payments.map((payment) => (
                        <tr key={payment._id}>
                          <td>{formatDate(payment.paymentDate)}</td>
                          <td>{payment.description || "Gym Membership"}</td>
                          <td>{payment.paymentMethod}</td>
                          <td>{formatCurrency(payment.amount)}</td>
                          <td>
                            <span
                              className={`member-payment-status ${payment.status?.toLowerCase()}`}
                            >
                              {payment.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default MyPayments;
