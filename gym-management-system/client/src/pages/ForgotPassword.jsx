
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/forgot-password", {
        email,
      });

      setMessage(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to process your request. Please try again."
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
          <span className="login-eyebrow">ACCOUNT RECOVERY</span>
          <h1>Forgot Password?</h1>
          <p>
            Enter your registered email address. We will send you a
            password reset link.
          </p>
        </div>

        {message && (
          <div className="login-success">
            {message}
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
            <label htmlFor="forgot-email">Email Address</label>
            <input
              id="forgot-email"
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <button
            type="submit"
            className="premium-login-button"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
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

export default ForgotPassword;
