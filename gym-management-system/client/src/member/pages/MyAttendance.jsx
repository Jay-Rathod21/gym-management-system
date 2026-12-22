import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../MemberAuth.css";

function MyAttendance() {
  const navigate = useNavigate();

  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await api.get("/member-portal/attendance");
        setAttendance(response.data.attendance || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load attendance history.",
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

    fetchAttendance();
  }, [navigate]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (time) => {
    if (!time) return "Not checked out";

    return new Date(time).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const totalPresent = attendance.filter(
    (record) => record.status === "Present",
  ).length;

  const totalAbsent = attendance.filter(
    (record) => record.status === "Absent",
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
          <h1>My Attendance</h1>
          <p>
            Track your gym visits and stay consistent with your fitness goals.
          </p>
        </section>

        {loading ? (
          <div className="member-dashboard-loading">
            Loading attendance history...
          </div>
        ) : error ? (
          <div className="member-membership-message member-membership-error">
            {error}
          </div>
        ) : (
          <>
            <section className="member-attendance-summary">
              <div className="member-attendance-summary-card">
                <span>Total Records</span>
                <strong>{attendance.length}</strong>
              </div>

              <div className="member-attendance-summary-card">
                <span>Present Days</span>
                <strong>{totalPresent}</strong>
              </div>

              <div className="member-attendance-summary-card">
                <span>Absent Days</span>
                <strong>{totalAbsent}</strong>
              </div>
            </section>

            <section className="member-attendance-history">
              <div className="member-attendance-history-heading">
                <div>
                  <span>YOUR ACTIVITY</span>
                  <h2>Attendance History</h2>
                </div>
                <span className="member-attendance-record-count">
                  {attendance.length} Records
                </span>
              </div>

              {attendance.length === 0 ? (
                <div className="member-attendance-empty">
                  <span>✦</span>
                  <h3>No attendance records yet</h3>
                  <p>
                    Your gym attendance history will appear here once the gym
                    records your visits.
                  </p>
                </div>
              ) : (
                <div className="member-attendance-table-wrapper">
                  <table className="member-attendance-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Check In</th>
                        <th>Check Out</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {attendance.map((record) => (
                        <tr key={record._id}>
                          <td>{formatDate(record.date)}</td>
                          <td>{formatTime(record.checkIn)}</td>
                          <td>{formatTime(record.checkOut)}</td>
                          <td>
                            <span
                              className={`member-attendance-status ${record.status?.toLowerCase()}`}
                            >
                              {record.status}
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

export default MyAttendance;
