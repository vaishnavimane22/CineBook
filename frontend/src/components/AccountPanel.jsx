import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AccountPanel.css";

const NAV_ITEMS = [
  { path: "/profile", label: "My Profile", icon: "" },
  { path: "/bookings", label: "My Bookings", icon: "" },
];

const AccountPanel = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="account-panel">
      {/* Avatar */}
      <div className="account-avatar-wrap">
        <div className="account-avatar">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <div className="account-user-info">
          <span className="account-name">{user?.name}</span>
          <span className="account-email">{user?.email}</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="account-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `account-nav-item ${isActive ? "active" : ""}`
            }
            end
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <button className="account-logout" onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
};

export default AccountPanel;