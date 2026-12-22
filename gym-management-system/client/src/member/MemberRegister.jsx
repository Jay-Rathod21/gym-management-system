
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./MemberAuth.css";

function MemberRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/member-register", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      navigate("/member/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please check your details."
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
          <span className="member-auth-eyebrow">YOUR FITNESS JOURNEY</span>
          <h1>
            YOUR<br />
            STRONGER<br />
            <span>SELF STARTS HERE.</span>
          </h1>
          <p>
            Create your FITLIFE account and stay connected
            with your fitness journey.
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

          <span className="member-auth-eyebrow">BECOME A MEMBER</span>
          <h2>Create Account</h2>
          <p className="member-auth-subtitle">
            Register using the details already registered with your gym.
          </p>

          {error && (
            <div className="member-auth-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="member-auth-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="member-auth-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your registered email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="member-auth-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter your registered phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="member-auth-field">
              <label>Password</label>
              <div className="member-auth-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password (minimum 8 characters)"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="member-auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="member-auth-field">
              <label>Confirm Password</label>
              <div className="member-auth-password-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="member-auth-password-toggle"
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
              className="member-auth-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create My Account"}
            </button>
          </form>

          <p className="member-auth-switch">
            Already have an account?{" "}
            <Link to="/member-login">Login here</Link>
          </p>

          <p className="member-auth-back">
            <Link to="/">← Back to FITLIFE Website</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default MemberRegister;
