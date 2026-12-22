
import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!token) {
      setError("Reset token is missing. Please request a new link.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/reset-password", {
        token,
        password,
      });

      setMessage(response.data.message);

      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/login");
      }, 2500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reset password. Please request a new link."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container premium-login">
      <div className="login-decoration">
        <div className="login-decoration-circle"></div>
        <div className="login-decoration-circle circle-two"></div>
        <div className="login-decoration-mark">F</div>
      </div>

      <div className="login-card premium-login-card">
        <div className="login-brand">
          <div className="login-brand-icon">F</div>
          <div>
            <h2>FITLIFE</h2>
            <span>GYM MANAGEMENT SYSTEM</span>
          </div>
        </div>

        <div className="login-heading">
          <span className="login-eyebrow">ACCOUNT SECURITY</span>
          <h1>Reset Password</h1>
          <p>Create a new password for your account.</p>
        </div>

        {message && (
          <div className="login-success">
            {message}
            <p>You will be redirected to Admin Login shortly.</p>
          </div>
        )}

        {error && (
          <div className="login-error">
            <span>!</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="reset-password">New Password</label>

            <div className="login-password-wrapper">
              <input
                id="reset-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />

              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="confirm-reset-password">
              Confirm New Password
            </label>

            <div className="login-password-wrapper">
              <input
                id="confirm-reset-password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />

              <button
                type="button"
                className="login-password-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="premium-login-button"
            disabled={loading || !!message}
          >
            {loading ? "Updating Password..." : "Reset Password"}
            {!loading && <span>→</span>}
          </button>
        </form>

        <div className="login-forgot-password">
          <Link to="/login">← Back to Admin Login</Link>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
