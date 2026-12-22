
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./MemberAuth.css";

function MemberLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await api.post("/auth/member-login", {
        email: formData.email.trim(),
        password: formData.password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      navigate("/member/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="member-auth-page">
      <div className="member-auth-visual">
        <Link to="/" className="member-auth-brand">
          <span>F</span> FITLIFE
        </Link>

        <div className="member-auth-visual-content">
          <span className="member-auth-eyebrow">WELCOME BACK</span>
          <h1>
            YOUR
            <br />
            JOURNEY.
            <br />
            <span>YOUR PROGRESS.</span>
          </h1>
          <p>
            Log in to access your personal fitness dashboard, membership
            information, attendance, and payment history.
          </p>
        </div>

        <div className="member-auth-visual-footer">
          BUILD STRENGTH. BUILD CONFIDENCE.
        </div>
      </div>

      <div className="member-auth-form-section">
        <div className="member-auth-form-container">
          <Link to="/" className="member-auth-mobile-brand">
            FITLIFE
          </Link>

          <span className="member-auth-eyebrow">MEMBER PORTAL</span>
          <h2>Welcome Back</h2>
          <p className="member-auth-subtitle">
            Enter your account details to continue your fitness journey.
          </p>

          {error && <div className="member-auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="member-auth-field">
              <label htmlFor="member-login-email">Email Address</label>
              <input
                id="member-login-email"
                type="email"
                name="email"
                placeholder="Enter your registered email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>

            <div className="member-auth-field">
              <label htmlFor="member-login-password">Password</label>

              <div className="member-auth-password-wrapper">
                <input
                  id="member-login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="member-auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="member-auth-forgot-password">
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>

            <button
              type="submit"
              className="member-auth-submit"
              disabled={loading}
            >
              {loading ? "Logging In..." : "Login to My Account"}
            </button>
          </form>

          <p className="member-auth-switch">
            Don't have an account?{" "}
            <Link to="/member-register">Register here</Link>
          </p>

          <p className="member-auth-back">
            <Link to="/">← Back to FITLIFE Website</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default MemberLogin;
