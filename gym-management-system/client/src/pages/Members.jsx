
import { useEffect, useState } from "react";
import api from "../services/api";
import DashboardLayout from "../layouts/DashboardLayout";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  gender: "Male",
  age: "",
  membershipType: "Monthly",
  membershipStatus: "Active",
};

function Members() {
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchMembers = async () => {
    try {
      const response = await api.get("/members");
      setMembers(response.data.members || []);
    } catch (err) {
      setError("Unable to load members. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  // Format membership dates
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

  // Check whether a membership expires within the next 7 calendar days
  const isExpiringSoon = (member) => {
    if (
      member.membershipStatus !== "Active" ||
      !member.membershipEndDate
    ) {
      return false;
    }

    const expiryDate = new Date(member.membershipEndDate);

    if (Number.isNaN(expiryDate.getTime())) {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sevenDaysLater = new Date(today);
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);
    sevenDaysLater.setHours(23, 59, 59, 999);

    return expiryDate >= today && expiryDate <= sevenDaysLater;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!/^[a-zA-Z\s]{2,50}$/.test(form.name.trim())) {
      setError("Name must contain 2-50 characters and only letters.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    const age = Number(form.age);

    if (!Number.isInteger(age) || age < 16 || age > 100) {
      setError("Age must be a whole number between 16 and 100.");
      return;
    }

    try {
      const memberData = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        age,
      };

      if (editingId) {
        await api.put(`/members/${editingId}`, memberData);
        setMessage("Member updated successfully!");
      } else {
        await api.post("/members", memberData);
        setMessage("Member added successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchMembers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save member. Check the entered details."
      );
    }
  };

  const handleEdit = (member) => {
    setForm({
      name: member.name,
      email: member.email,
      phone: member.phone,
      gender: member.gender,
      age: member.age,
      membershipType: member.membershipType,
      membershipStatus: member.membershipStatus,
    });

    setEditingId(member._id);
    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this member?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/members/${id}`);
      setMessage("Member deleted successfully!");
      setError("");

      if (editingId === id) {
        setEditingId(null);
        setForm(initialForm);
      }

      await fetchMembers();
    } catch (err) {
      setError("Unable to delete member.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
    setError("");
  };

  const filteredMembers = members.filter((member) => {
    const searchText = search.toLowerCase();

    return (
      member.name.toLowerCase().includes(searchText) ||
      member.email.toLowerCase().includes(searchText) ||
      member.phone.includes(searchText)
    );
  });

  const activeCount = members.filter(
    (member) => member.membershipStatus === "Active"
  ).length;

  const expiredCount = members.filter(
    (member) => member.membershipStatus === "Expired"
  ).length;

  const pendingCount = members.filter(
    (member) => member.membershipStatus === "Pending"
  ).length;

  const expiringCount = members.filter(isExpiringSoon).length;

  return (
    <DashboardLayout>
      <div className="premium-members">

        {/* Page heading */}
        <div className="members-page-heading">
          <div>
            <span className="dashboard-eyebrow">
              MEMBER MANAGEMENT
            </span>
            <h1>Members</h1>
            <p>
              Manage your gym community, membership details,
              and member activity.
            </p>
          </div>

          <div className="members-heading-count">
            <span>TOTAL MEMBERS</span>
            <strong>{members.length}</strong>
          </div>
        </div>

        {/* Member summary cards */}
        <section className="members-summary-grid">
          <div className="members-summary-card">
            <span className="members-summary-icon">♙</span>
            <div>
              <p>Total Members</p>
              <h3>{members.length}</h3>
            </div>
          </div>

          <div className="members-summary-card">
            <span className="members-summary-icon active">✦</span>
            <div>
              <p>Active Members</p>
              <h3>{activeCount}</h3>
            </div>
          </div>

          <div className="members-summary-card">
            <span className="members-summary-icon expired">◷</span>
            <div>
              <p>Expired Members</p>
              <h3>{expiredCount}</h3>
            </div>
          </div>

          <div className="members-summary-card">
            <span className="members-summary-icon pending">▤</span>
            <div>
              <p>Pending Members</p>
              <h3>{pendingCount}</h3>
            </div>
          </div>

          <div className="members-summary-card">
            <span className="members-summary-icon">!</span>
            <div>
              <p>Expiring Soon</p>
              <h3>{expiringCount}</h3>
            </div>
          </div>
        </section>

        {/* Add or edit member form */}
        <section className="premium-member-form-card">
          <div className="premium-member-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                MEMBER DETAILS
              </span>
              <h2>{editingId ? "Edit Member" : "Add New Member"}</h2>
              <p>
                {editingId
                  ? "Update the selected member's information."
                  : "Enter the details below to register a new gym member."}
              </p>
            </div>

            <div className="member-form-heading-icon">
              {editingId ? "✎" : "+"}
            </div>
          </div>

          {message && (
            <div className="success-message">{message}</div>
          )}

          {error && (
            <div className="error-message">{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="premium-member-form-grid">

              <div className="form-group">
                <label htmlFor="member-name">Full Name</label>
                <input
                  id="member-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="member-email">Email Address</label>
                <input
                  id="member-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="member-phone">Phone Number</label>
                <input
                  id="member-phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength="10"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter 10-digit phone number"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="member-age">Age</label>
                <input
                  id="member-age"
                  name="age"
                  type="number"
                  min="16"
                  max="100"
                  step="1"
                  value={form.age}
                  onChange={handleChange}
                  placeholder="Enter age"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="member-gender">Gender</label>
                <select
                  id="member-gender"
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="member-plan">Membership Plan</label>
                <select
                  id="member-plan"
                  name="membershipType"
                  value={form.membershipType}
                  onChange={handleChange}
                >
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Half-Yearly">Half-Yearly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="member-status">Membership Status</label>
                <select
                  id="member-status"
                  name="membershipStatus"
                  value={form.membershipStatus}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Expired">Expired</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

            </div>

            <div className="premium-member-form-actions">
              <button className="members-submit-button" type="submit">
                {editingId ? "Save Changes" : "Add Member"}
                <span>→</span>
              </button>

              {editingId && (
                <button
                  className="members-cancel-button"
                  type="button"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Members table */}
        <section className="premium-members-table-card">
          <div className="premium-members-table-heading">
            <div>
              <span className="dashboard-eyebrow">
                YOUR GYM COMMUNITY
              </span>
              <h2>All Members</h2>
              <p>
                Showing {filteredMembers.length} of {members.length} members
              </p>
            </div>

            <div className="premium-member-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search name, email or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="dashboard-loading">
              <div className="dashboard-loading-spinner"></div>
              <p>Loading member records...</p>
            </div>
          ) : (
            <div className="premium-members-table-wrapper">
              <table className="premium-members-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Contact</th>
                    <th>Age</th>
                    <th>Membership Plan</th>
                    <th>Start Date</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMembers.map((member) => (
                    <tr key={member._id}>
                      <td>
                        <div className="premium-member-name">
                          <div className="premium-member-avatar">
                            {member.name.charAt(0).toUpperCase()}
                          </div>

                          <strong>{member.name}</strong>
                        </div>
                      </td>

                      <td>
                        <div className="premium-member-contact">
                          <span>{member.email}</span>
                          <small>{member.phone}</small>
                        </div>
                      </td>

                      <td>{member.age}</td>

                      <td>
                        <span className="premium-member-plan">
                          {member.membershipType}
                        </span>
                      </td>

                      <td>
                        {formatDate(
                          member.membershipStartDate || member.joiningDate
                        )}
                      </td>

                      <td>
                        <div className="premium-member-contact">
                          <span>
                            {formatDate(member.membershipEndDate)}
                          </span>

                          {isExpiringSoon(member) && (
                            <small>Expiring soon</small>
                          )}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`premium-member-status ${(member.membershipStatus || "").toLowerCase()}`}
                        >
                          {member.membershipStatus}
                        </span>
                      </td>

                      <td>
                        <div className="premium-member-actions">
                          <button
                            className="premium-member-edit"
                            onClick={() => handleEdit(member)}
                          >
                            Edit
                          </button>

                          <button
                            className="premium-member-delete"
                            onClick={() => handleDelete(member._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredMembers.length === 0 && (
                    <tr>
                      <td colSpan="8" className="premium-members-empty">
                        <span>♙</span>
                        <strong>No members found</strong>
                        <p>
                          Try another search or add a new member.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </DashboardLayout>
  );
}

export default Members;
