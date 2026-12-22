
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      window.location.href = "/";
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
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
          <span className="login-eyebrow">WELCOME BACK</span>
          <h1>Good to see you.</h1>
          <p>Sign in to manage your fitness workspace.</p>
        </div>

        {error && (
          <div className="login-error">
            <span>!</span>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="login-field">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="Enter your admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="login-password">Password</label>
            <div className="login-password-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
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

          <div className="login-forgot-password">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          <button
            type="submit"
            className="premium-login-button"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
            {!loading && <span>→</span>}
          </button>
        </form>

        <div className="login-footer">
          <span className="login-footer-dot"></span>
          SECURE ADMIN ACCESS
        </div>
      </div>

      <div className="login-side-caption">
        <span>FITNESS</span>
        <span>·</span>
        <span>COMMUNITY</span>
        <span>·</span>
        <span>GROWTH</span>
      </div>
    </div>
  );
}

export default Login;
