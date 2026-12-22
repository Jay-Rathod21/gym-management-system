import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";

function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Today's date
  const today = new Date().toDateString();

  // Fetch members and attendance records
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [attendanceResponse, membersResponse] = await Promise.all([
        api.get("/attendance"),
        api.get("/members"),
      ]);

      setAttendance(attendanceResponse.data.records || []);
      setMembers(membersResponse.data.members || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load attendance data.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Check whether an attendance record belongs to today
  const isToday = (record) => new Date(record.date).toDateString() === today;

  // Today's attendance records
  const todayRecords = attendance.filter(isToday);

  // Summary statistics
  const checkedInToday = todayRecords.length;

  const checkedOutToday = todayRecords.filter(
    (record) => record.checkOut,
  ).length;

  const currentlyInside = todayRecords.filter(
    (record) => !record.checkOut,
  ).length;

  // Members who have not checked in today
  const availableMembers = members.filter((member) => {
    const alreadyMarked = attendance.some(
      (record) => record.member?._id === member._id && isToday(record),
    );

    return !alreadyMarked;
  });

  // Mark member attendance
  const handleCheckIn = async (memberId) => {
    setError("");
    setSuccess("");

    if (!memberId) {
      setError("Please select a valid member to check in.");
      return;
    }

    const alreadyMarked = attendance.some(
      (record) => record.member?._id === memberId && isToday(record),
    );

    if (alreadyMarked) {
      setError("This member's attendance is already marked today.");
      return;
    }

    try {
      const response = await api.post("/attendance", {
        member: memberId,
      });

      setSuccess(response.data.message || "Member checked in successfully!");

      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to mark attendance.");
    }
  };

  // Check out member
  const handleCheckOut = async (attendanceId) => {
    setError("");
    setSuccess("");

    try {
      const response = await api.patch(`/attendance/${attendanceId}/checkout`);

      setSuccess(response.data.message || "Member checked out successfully!");

      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to check out member.");
    }
  };

  // Delete attendance record
  const handleDelete = async (attendanceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attendance record?",
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await api.delete(`/attendance/${attendanceId}`);

      setSuccess(
        response.data.message || "Attendance record deleted successfully!",
      );

      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete attendance.");
    }
  };

  // Search attendance records
  const filteredAttendance = attendance.filter((record) => {
    const memberName = record.member?.name || "";
    const memberEmail = record.member?.email || "";
    const searchTerm = search.toLowerCase().trim();

    return (
      memberName.toLowerCase().includes(searchTerm) ||
      memberEmail.toLowerCase().includes(searchTerm)
    );
  });

  // Format date and time
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <DashboardLayout>
      <div className="premium-attendance">
        {/* Page Header */}
        <div className="premium-attendance-header">
          <div>
            <span className="premium-attendance-eyebrow">DAILY OPERATIONS</span>
            <h1>Attendance Management</h1>
            <p>Track member visits, check-ins and check-outs.</p>
          </div>

          <div className="premium-attendance-date">
            <span className="premium-attendance-date-icon">◷</span>
            <div>
              <span>TODAY</span>
              <strong>
                {new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </strong>
            </div>
          </div>
        </div>

        {/* Success and Error Messages */}
        {success && (
          <div className="premium-attendance-alert success">
            <span>✓</span>
            {success}
          </div>
        )}

        {error && (
          <div className="premium-attendance-alert error">
            <span>!</span>
            {error}
          </div>
        )}

        {/* Attendance Summary */}
        <div className="premium-attendance-stats">
          <div className="premium-attendance-stat-card">
            <div className="premium-attendance-stat-top">
              <span className="premium-attendance-stat-label">
                TOTAL RECORDS
              </span>
              <span className="premium-attendance-stat-icon">▤</span>
            </div>
            <h2>{attendance.length}</h2>
            <p>All attendance entries</p>
          </div>

          <div className="premium-attendance-stat-card">
            <div className="premium-attendance-stat-top">
              <span className="premium-attendance-stat-label">
                TODAY'S CHECK-INS
              </span>
              <span className="premium-attendance-stat-icon">↗</span>
            </div>
            <h2>{checkedInToday}</h2>
            <p>Members marked present today</p>
          </div>

          <div className="premium-attendance-stat-card">
            <div className="premium-attendance-stat-top">
              <span className="premium-attendance-stat-label">CHECKED OUT</span>
              <span className="premium-attendance-stat-icon">✓</span>
            </div>
            <h2>{checkedOutToday}</h2>
            <p>Members who finished their visit</p>
          </div>

          <div className="premium-attendance-stat-card">
            <div className="premium-attendance-stat-top">
              <span className="premium-attendance-stat-label">
                CURRENTLY INSIDE
              </span>
              <span className="premium-attendance-stat-icon">●</span>
            </div>
            <h2>{currentlyInside}</h2>
            <p>Today's visits without check-out</p>
          </div>
        </div>

        {/* Member Check In */}
        <section className="premium-attendance-section">
          <div className="premium-attendance-section-heading">
            <div>
              <span className="premium-attendance-eyebrow">MEMBER ENTRY</span>
              <h2>Member Check In</h2>
              <p>Select a member to record their gym visit.</p>
            </div>

            <span className="premium-attendance-count">
              {availableMembers.length} AVAILABLE
            </span>
          </div>

          {loading ? (
            <div className="premium-attendance-loading">
              <div className="premium-attendance-loader" />
              <p>Loading member records...</p>
            </div>
          ) : availableMembers.length === 0 ? (
            <div className="premium-attendance-empty compact">
              <div className="premium-attendance-empty-icon">✓</div>
              <h3>All members are accounted for</h3>
              <p>Every member has already been marked for today.</p>
            </div>
          ) : (
            <div className="premium-attendance-member-grid">
              {availableMembers.map((member) => (
                <div
                  className="premium-attendance-member-card"
                  key={member._id}
                >
                  <div className="premium-attendance-member-info">
                    <div className="premium-attendance-avatar">
                      {(member.name || "M").charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h3>{member.name}</h3>
                      <p>{member.email}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="premium-attendance-checkin-btn"
                    onClick={() => handleCheckIn(member._id)}
                  >
                    Check In <span>→</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Attendance Records */}
        <section className="premium-attendance-section premium-attendance-records">
          <div className="premium-attendance-records-heading">
            <div>
              <span className="premium-attendance-eyebrow">
                ATTENDANCE HISTORY
              </span>
              <h2>Attendance Records</h2>
              <p>View and manage member attendance history.</p>
            </div>

            <input
              type="text"
              className="premium-attendance-search"
              placeholder="Search by member name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="premium-attendance-loading">
              <div className="premium-attendance-loader" />
              <p>Loading attendance records...</p>
            </div>
          ) : filteredAttendance.length === 0 ? (
            <div className="premium-attendance-empty">
              <div className="premium-attendance-empty-icon">▤</div>
              <h3>No attendance records found</h3>
              <p>
                {search
                  ? "Try another member name or email."
                  : "Attendance records will appear here after members check in."}
              </p>
            </div>
          ) : (
            <div className="premium-attendance-table-wrapper">
              <table className="premium-attendance-table">
                <thead>
                  <tr>
                    <th>MEMBER</th>
                    <th>DATE</th>
                    <th>CHECK IN</th>
                    <th>CHECK OUT</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAttendance.map((record) => (
                    <tr key={record._id}>
                      <td>
                        <div className="premium-attendance-table-member">
                          <div className="premium-attendance-table-avatar">
                            {(record.member?.name || "M")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>{record.member?.name || "Unknown"}</strong>
                            <span>{record.member?.email || "-"}</span>
                          </div>
                        </div>
                      </td>

                      <td>{formatDate(record.date)}</td>

                      <td>{formatTime(record.checkIn)}</td>

                      <td>
                        {record.checkOut ? formatTime(record.checkOut) : "—"}
                      </td>

                      <td>
                        <span
                          className={`premium-attendance-status ${
                            record.checkOut ? "completed" : "present"
                          }`}
                        >
                          <span />
                          {record.status || "Present"}
                        </span>
                      </td>

                      <td>
                        <div className="premium-attendance-actions">
                          {!record.checkOut && (
                            <button
                              type="button"
                              className="premium-attendance-checkout-btn"
                              onClick={() => handleCheckOut(record._id)}
                            >
                              Check Out
                            </button>
                          )}

                          <button
                            type="button"
                            className="premium-attendance-delete-btn"
                            onClick={() => handleDelete(record._id)}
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

export default Attendance;
