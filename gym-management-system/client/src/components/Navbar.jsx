function Navbar() {
  let adminName = "Admin";

  try {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      const user = JSON.parse(savedUser);
      adminName = user.name || "Admin";
    }
  } catch (error) {
    console.error("Unable to read admin information:", error);
  }

  const adminInitial = adminName.charAt(0).toUpperCase();

  return (
    <header className="navbar premium-navbar">
      <div className="navbar-brand">
        <div className="navbar-brand-mark">F</div>

        <div className="navbar-brand-text">
          <h2>FITLIFE</h2>
          <span>GYM MANAGEMENT</span>
        </div>
      </div>

      <div className="navbar-right">
        <div className="navbar-admin-info">
          <span className="navbar-admin-label">WELCOME BACK</span>
          <span className="navbar-admin-name">{adminName}</span>
        </div>

        <div className="profile-icon premium-profile-icon">{adminInitial}</div>
      </div>
    </header>
  );
}

export default Navbar;
