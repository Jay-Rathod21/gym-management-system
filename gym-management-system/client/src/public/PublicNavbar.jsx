import React from "react";
import { Link, useLocation } from "react-router-dom";

function PublicNavbar() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="public-navbar">
      <div className="public-navbar-inner">
        <Link to="/" className="public-brand">
          <span className="public-brand-icon">F</span>
          <span>FITLIFE</span>
        </Link>

        <nav className="public-nav-links">
          <Link to="/" className={isActive("/") ? "active" : ""}>
            Home
          </Link>

          <Link to="/about" className={isActive("/about") ? "active" : ""}>
            About
          </Link>

          <Link
            to="/services"
            className={isActive("/services") ? "active" : ""}
          >
            Services
          </Link>

          <Link
            to="/membership-plans"
            className={isActive("/membership-plans") ? "active" : ""}
          >
            Membership
          </Link>
        </nav>

        <div className="public-nav-actions">
          <Link to="/member-login" className="public-login-link">
            Login
          </Link>

          <Link to="/member-register" className="public-join-button">
            Join Now
          </Link>
        </div>
      </div>
    </header>
  );
}

export default PublicNavbar;
