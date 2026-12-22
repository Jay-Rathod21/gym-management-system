
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../MemberAuth.css";

function MyProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    gender: "",
    age: "",
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get("/member-portal/profile");
      const member = response.data.member;

      setProfile(member);
      setFormData({
        name: member.name || "",
        phone: member.phone || "",
        gender: member.gender || "",
        age: member.age || "",
      });
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/member-login");
        return;
      }

      setError(err.response?.data?.message || "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPassword((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPasswordError("");
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.name.trim() || !formData.phone.trim()) {
      setError("Name and phone number are required.");
      return;
    }

    if (
      formData.age !== "" &&
      (!Number.isInteger(Number(formData.age)) ||
        Number(formData.age) < 16 ||
        Number(formData.age) > 100)
    ) {
      setError("Please enter a valid age between 16 and 100.");
      return;
    }

    try {
      setSaving(true);

      const updatedData = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        gender: formData.gender,
        age: formData.age === "" ? undefined : Number(formData.age),
      };

      const response = await api.put("/member-portal/profile", updatedData);
      const updatedMember = response.data.member;

      setProfile(updatedMember);
      setFormData({
        name: updatedMember.name || "",
        phone: updatedMember.phone || "",
        gender: updatedMember.gender || "",
        age: updatedMember.age || "",
      });

      const savedUser = JSON.parse(localStorage.getItem("user") || "null");

      if (savedUser) {
        savedUser.name = updatedMember.name;
        localStorage.setItem("user", JSON.stringify(savedUser));
      }

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordError("");

    if (
      !password.currentPassword ||
      !password.newPassword ||
      !password.confirmPassword
    ) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (password.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    if (password.currentPassword === password.newPassword) {
      setPasswordError(
        "New password must be different from current password."
      );
      return;
    }

    try {
      setPasswordSaving(true);

      await api.put("/auth/change-password", {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });

      // The backend invalidates the old login token after password change.
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      navigate("/member-login", { replace: true });
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/member-login", { replace: true });
        return;
      }

      setPasswordError(
        err.response?.data?.message || "Unable to change your password."
      );
    } finally {
      setPasswordSaving(false);
    }
  };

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

          <h1>My Profile</h1>

          <p>
            Manage your personal details and keep your account information up to
            date.
          </p>
        </section>

        {loading ? (
          <div className="member-dashboard-loading">
            Loading your profile...
          </div>
        ) : !profile ? (
          <div className="member-membership-message member-membership-error">
            {error || "Profile not found."}
          </div>
        ) : (
          <>
            {/* Profile Overview */}
            <div className="member-profile-overview">
              <div className="member-profile-avatar">
                {profile.name?.charAt(0)?.toUpperCase() || "M"}
              </div>

              <div className="member-profile-identity">
                <span className="member-profile-label">MEMBER PROFILE</span>
                <h2>{profile.name}</h2>
                <p>{profile.email}</p>
              </div>

              <div className="member-profile-membership">
                <div className="member-profile-membership-item">
                  <span>Membership Plan</span>
                  <strong>{profile.membershipType || "Not assigned"}</strong>
                </div>

                <div className="member-profile-membership-item">
                  <span>Account Status</span>
                  <strong>{profile.membershipStatus || "Not assigned"}</strong>
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div className="member-profile-form-card">
              <div className="member-profile-form-heading">
                <div className="member-profile-heading-icon">
                  <span>01</span>
                </div>

                <div>
                  <h2>Personal Information</h2>
                  <p>
                    Update the personal details associated with your account.
                  </p>
                </div>
              </div>

              {error && (
                <div className="member-profile-message member-profile-error">
                  {error}
                </div>
              )}

              {success && (
                <div className="member-profile-message member-profile-success">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="member-profile-form">
                <div className="member-profile-fields">
                  <div className="member-profile-field">
                    <label htmlFor="profile-name">
                      Full Name <span>*</span>
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="member-profile-field">
                    <label htmlFor="profile-email">Email Address</label>
                    <input
                      id="profile-email"
                      type="email"
                      value={profile.email || ""}
                      disabled
                    />
                    <small>Email address cannot be changed here.</small>
                  </div>

                  <div className="member-profile-field">
                    <label htmlFor="profile-phone">
                      Phone Number <span>*</span>
                    </label>
                    <input
                      id="profile-phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter your phone number"
                      required
                    />
                  </div>

                  <div className="member-profile-field">
                    <label htmlFor="profile-gender">Gender</label>
                    <select
                      id="profile-gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="member-profile-field">
                    <label htmlFor="profile-age">Age</label>
                    <input
                      id="profile-age"
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      min="16"
                      max="100"
                      placeholder="Enter your age"
                    />
                  </div>
                </div>

                <div className="member-profile-form-footer">
                  <p>
                    <span>*</span> Required fields
                  </p>

                  <button
                    type="submit"
                    className="member-profile-save"
                    disabled={saving}
                  >
                    {saving ? (
                      "Saving..."
                    ) : (
                      <>
                        Save Changes
                        <span>→</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Change Password */}
            <div className="member-profile-form-card">
              <div className="member-profile-form-heading">
                <div className="member-profile-heading-icon">
                  <span>02</span>
                </div>

                <div>
                  <h2>Change Password</h2>
                  <p>
                    Update your account password to keep your member account
                    secure.
                  </p>
                </div>
              </div>

              {passwordError && (
                <div className="member-profile-message member-profile-error">
                  {passwordError}
                </div>
              )}

              <form
                onSubmit={handlePasswordSubmit}
                className="member-profile-form"
              >
                <div className="member-profile-fields">
                  <div className="member-profile-field">
                    <label htmlFor="member-current-password">
                      Current Password
                    </label>
                    <div className="member-auth-password-wrapper">
                      <input
                        id="member-current-password"
                        type={showPasswords.current ? "text" : "password"}
                        name="currentPassword"
                        value={password.currentPassword}
                        onChange={handlePasswordChange}
                        autoComplete="current-password"
                        placeholder="Enter current password"
                        required
                      />
                      <button
                        type="button"
                        className="member-auth-password-toggle"
                        onClick={() => togglePasswordVisibility("current")}
                      >
                        {showPasswords.current ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <div className="member-profile-field">
                    <label htmlFor="member-new-password">New Password</label>
                    <div className="member-auth-password-wrapper">
                      <input
                        id="member-new-password"
                        type={showPasswords.new ? "text" : "password"}
                        name="newPassword"
                        value={password.newPassword}
                        onChange={handlePasswordChange}
                        minLength={8}
                        autoComplete="new-password"
                        placeholder="Minimum 8 characters"
                        required
                      />
                      <button
                        type="button"
                        className="member-auth-password-toggle"
                        onClick={() => togglePasswordVisibility("new")}
                      >
                        {showPasswords.new ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <div className="member-profile-field">
                    <label htmlFor="member-confirm-password">
                      Confirm New Password
                    </label>
                    <div className="member-auth-password-wrapper">
                      <input
                        id="member-confirm-password"
                        type={showPasswords.confirm ? "text" : "password"}
                        name="confirmPassword"
                        value={password.confirmPassword}
                        onChange={handlePasswordChange}
                        autoComplete="new-password"
                        placeholder="Re-enter new password"
                        required
                      />
                      <button
                        type="button"
                        className="member-auth-password-toggle"
                        onClick={() => togglePasswordVisibility("confirm")}
                      >
                        {showPasswords.confirm ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="member-profile-form-footer">
                  <p>
                    Use at least 8 characters. You will need to log in again
                    after changing your password.
                  </p>

                  <button
                    type="submit"
                    className="member-profile-save"
                    disabled={passwordSaving}
                  >
                    {passwordSaving ? (
                      "Changing..."
                    ) : (
                      <>
                        Change Password
                        <span>→</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Privacy Information */}
            <div className="member-profile-note">
              <span className="member-profile-note-icon">i</span>
              <div>
                <strong>Your information is private</strong>
                <p>
                  Your personal information is used to manage your gym
                  membership and account.
                </p>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default MyProfile;
