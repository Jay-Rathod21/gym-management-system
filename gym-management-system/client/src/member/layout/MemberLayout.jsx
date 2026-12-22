import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "../MemberAuth.css";

const navigationItems = [
  { label: "Dashboard", path: "/member/dashboard", icon: "⌂" },
  { label: "My Membership", path: "/member/membership", icon: "◇" },
  { label: "My Attendance", path: "/member/attendance", icon: "◷" },
  { label: "My Payments", path: "/member/payments", icon: "₹" },
  { label: "My Profile", path: "/member/profile", icon: "○" },
  { label: "My Renewals", path: "/member/renewals", icon: "↻" },
];

function MemberLayout() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const memberName = user?.name || "Member";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/member-login", { replace: true });
  };

  return (
    <div className="member-shell">
      <aside className={`member-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="member-sidebar-brand">
          <span className="member-sidebar-brand-icon">F</span>
          <div>
            <h2>FITLIFE</h2>
            <span>MEMBER PORTAL</span>
          </div>
        </div>

        <div className="member-sidebar-profile">
          <div className="member-sidebar-avatar">
            {memberName.charAt(0).toUpperCase()}
          </div>

          <div className="member-sidebar-user-info">
            <strong>{memberName}</strong>
            <span>Gym Member</span>
          </div>
        </div>

        <span className="member-sidebar-label">MENU</span>

        <nav className="member-sidebar-nav">
          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/member/dashboard"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `member-sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="member-sidebar-link-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="member-sidebar-bottom">
          <NavLink
            to="/"
            className="member-sidebar-home-link"
            onClick={() => setMenuOpen(false)}
          >
            <span>↗</span> Visit Website
          </NavLink>

          <button
            type="button"
            className="member-sidebar-logout"
            onClick={handleLogout}
          >
            <span>⇥</span> Logout
          </button>

          <div className="member-sidebar-footer">
            FITLIFE GYM MANAGEMENT
            <br />
            <span>YOUR FITNESS. YOUR JOURNEY.</span>
          </div>
        </div>
      </aside>

      {menuOpen && (
        <button
          type="button"
          className="member-sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="member-shell-main">
        <header className="member-shell-header">
          <button
            type="button"
            className="member-menu-toggle"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label="Toggle navigation menu"
          >
            ☰
          </button>

          <div className="member-shell-header-title">
            <span>FITLIFE / MEMBER AREA</span>
            <strong>Welcome, {memberName}</strong>
          </div>

          <div className="member-shell-header-avatar">
            {memberName.charAt(0).toUpperCase()}
          </div>
        </header>

        <main className="member-shell-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MemberLayout;