
import { NavLink, useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const menuItems = [
    { path: "/", label: "Dashboard", icon: "⌂", end: true },
    { path: "/members", label: "Members", icon: "♙" },
    { path: "/trainers", label: "Trainers", icon: "✦" },
    { path: "/membership", label: "Membership Plans", icon: "▤" },
    { path: "/attendance", label: "Attendance", icon: "◷" },
    { path: "/payments", label: "Payments", icon: "₹" },
    { path: "/renewals", label: "Renewals", icon: "↻" },
    { path: "/reports", label: "Reports & Analytics", icon: "▥" },
    { path: "/settings", label: "Settings", icon: "⚙" },
  ];

  return (
    <aside className="sidebar premium-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">F</div>

        <div className="sidebar-brand-text">
          <h3>FITLIFE</h3>
          <span>YOUR FITNESS SPACE</span>
        </div>
      </div>

      <div className="sidebar-divider"></div>

      <p className="sidebar-section-label">MAIN MENU</p>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end || false}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            <span className="sidebar-link-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-bottom-note">
          <span className="sidebar-note-dot"></span>
          <span>GYM MANAGEMENT SYSTEM</span>
        </div>

        <button className="sidebar-logout" onClick={handleLogout}>
          <span className="sidebar-link-icon">↪</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
