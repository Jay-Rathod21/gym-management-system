
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";

function Settings() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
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

  const [gym, setGym] = useState({
    gymName: "",
    phone: "",
    email: "",
    address: "",
  });

  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [gymLoading, setGymLoading] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const [profileResponse, gymResponse] = await Promise.all([
        api.get("/auth/profile"),
        api.get("/gym-settings"),
      ]);

      const user = profileResponse.data.user;
      const gymData = gymResponse.data.settings;

      setProfile({
        name: user.name || "",
        email: user.email || "",
      });

      setGym({
        gymName: gymData.gymName || "",
        phone: gymData.phone || "",
        email: gymData.email || "",
        address: gymData.address || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load settings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleGymChange = (e) => {
    const { name, value } = e.target;

    setGym((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPassword((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const name = profile.name.trim();
    const email = profile.email.trim().toLowerCase();

    if (name.length < 2 || name.length > 50) {
      setError("Name must be between 2 and 50 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setProfileLoading(true);

      const response = await api.put("/auth/profile", {
        name,
        email,
      });

      const updatedUser = response.data.user;

      setProfile({
        name: updatedUser.name,
        email: updatedUser.email,
      });

      localStorage.setItem("user", JSON.stringify(updatedUser));

      setMessage(response.data.message || "Profile updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update profile.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!password.currentPassword || !password.newPassword || !password.confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }

    if (password.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (password.currentPassword === password.newPassword) {
      setError("New password must be different from current password.");
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await api.put("/auth/change-password", {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowPasswords({
        current: false,
        new: false,
        confirm: false,
      });

      // The backend invalidates the old token after changing the password.
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      navigate("/login", {
        replace: true,
        state: {
          message:
            response.data.message ||
            "Password changed successfully. Please log in again.",
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to change password.");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleGymSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const gymName = gym.gymName.trim();
    const phone = gym.phone.trim();
    const email = gym.email.trim().toLowerCase();

    if (gymName.length < 2 || gymName.length > 100) {
      setError("Gym name must be between 2 and 100 characters.");
      return;
    }

    if (phone && !/^\d{10}$/.test(phone)) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid gym email address.");
      return;
    }

    try {
      setGymLoading(true);

      const response = await api.put("/gym-settings", {
        gymName,
        phone,
        email,
        address: gym.address.trim(),
      });

      const updatedGym = response.data.settings;

      setGym({
        gymName: updatedGym.gymName || "",
        phone: updatedGym.phone || "",
        email: updatedGym.email || "",
        address: updatedGym.address || "",
      });

      setMessage(
        response.data.message || "Gym information updated successfully!"
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update gym information."
      );
    } finally {
      setGymLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="page-container premium-settings">
          <div className="premium-settings-heading">
            <span className="premium-settings-eyebrow">ACCOUNT CONTROL</span>
            <h1>Settings</h1>
            <p>Manage your administrator account and gym information.</p>
          </div>

          <div className="premium-settings-loading">
            <div className="premium-settings-spinner" />
            <h3>Loading your settings</h3>
            <p>Please wait while we fetch your account information.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="page-container premium-settings">
        <div className="premium-settings-heading">
          <span className="premium-settings-eyebrow">ACCOUNT CONTROL</span>
          <h1>Settings</h1>
          <p>
            Manage your administrator account, security, and gym profile from
            one place.
          </p>
        </div>

        {message && (
          <div className="premium-settings-alert success-message">
            <span className="premium-settings-alert-icon">✓</span>
            {message}
          </div>
        )}

        {error && (
          <div className="premium-settings-alert error-message">
            <span className="premium-settings-alert-icon">!</span>
            {error}
          </div>
        )}

        <div className="premium-settings-grid">
          {/* Admin Profile */}
          <section className="premium-settings-card">
            <div className="premium-settings-card-heading">
              <div className="premium-settings-icon">01</div>
              <div>
                <span className="premium-settings-eyebrow">
                  PERSONAL DETAILS
                </span>
                <h2>Admin Profile</h2>
                <p>Update your administrator account information.</p>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit}>
              <div className="premium-settings-form-grid">
                <div className="form-group">
                  <label htmlFor="adminName">Admin Name</label>
                  <input
                    id="adminName"
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    minLength="2"
                    maxLength="50"
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="adminEmail">Admin Email</label>
                  <input
                    id="adminEmail"
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div className="premium-settings-form-footer">
                <span className="premium-settings-helper">
                  Your account details are used for administration.
                </span>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={profileLoading}
                >
                  {profileLoading ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </section>

          {/* Change Password */}
          <section className="premium-settings-card">
            <div className="premium-settings-card-heading">
              <div className="premium-settings-icon">02</div>
              <div>
                <span className="premium-settings-eyebrow">
                  ACCOUNT SECURITY
                </span>
                <h2>Change Password</h2>
                <p>Keep your administrator account secure.</p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit}>
              <div className="premium-settings-form-grid">
                <div className="form-group premium-settings-full">
                  <label htmlFor="currentPassword">Current Password</label>
                  <div className="member-auth-password-wrapper">
                    <input
                      id="currentPassword"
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

                <div className="form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <div className="member-auth-password-wrapper">
                    <input
                      id="newPassword"
                      type={showPasswords.new ? "text" : "password"}
                      name="newPassword"
                      value={password.newPassword}
                      onChange={handlePasswordChange}
                      minLength="8"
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

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <div className="member-auth-password-wrapper">
                    <input
                      id="confirmPassword"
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

              <div className="premium-settings-form-footer">
                <span className="premium-settings-helper">
                  Use at least 8 characters for your new password. You will
                  need to log in again after changing it.
                </span>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={passwordLoading}
                >
                  {passwordLoading ? "Changing..." : "Change Password"}
                </button>
              </div>
            </form>
          </section>

          {/* Gym Information */}
          <section className="premium-settings-card premium-settings-gym-card">
            <div className="premium-settings-card-heading">
              <div className="premium-settings-icon">03</div>
              <div>
                <span className="premium-settings-eyebrow">
                  BUSINESS DETAILS
                </span>
                <h2>Gym Information</h2>
                <p>Manage your gym's contact and business information.</p>
              </div>
            </div>

            <form onSubmit={handleGymSubmit}>
              <div className="premium-settings-form-grid">
                <div className="form-group">
                  <label htmlFor="gymName">Gym Name</label>
                  <input
                    id="gymName"
                    type="text"
                    name="gymName"
                    value={gym.gymName}
                    onChange={handleGymChange}
                    maxLength="100"
                    placeholder="Enter gym name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="gymPhone">Contact Number</label>
                  <input
                    id="gymPhone"
                    type="tel"
                    name="phone"
                    value={gym.phone}
                    onChange={handleGymChange}
                    inputMode="numeric"
                    maxLength="10"
                    placeholder="10-digit phone number"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="gymEmail">Gym Email</label>
                  <input
                    id="gymEmail"
                    type="email"
                    name="email"
                    value={gym.email}
                    onChange={handleGymChange}
                    placeholder="Enter gym email"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="gymAddress">Gym Address</label>
                  <textarea
                    id="gymAddress"
                    name="address"
                    value={gym.address}
                    onChange={handleGymChange}
                    rows="4"
                    placeholder="Enter complete gym address"
                  />
                </div>
              </div>

              <div className="premium-settings-form-footer">
                <span className="premium-settings-helper">
                  These details represent your gym's business profile.
                </span>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={gymLoading}
                >
                  {gymLoading ? "Saving..." : "Save Gym Information"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Settings;
