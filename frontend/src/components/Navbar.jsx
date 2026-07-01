import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout, isLoggedIn, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/movies?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon"></span>
          <span className="logo-text">CineBook</span>
        </Link>

        {/* Search */}
        <form className="navbar-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search movies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-btn"></button>
        </form>

        {/* Nav Links */}
        <div className={`navbar-links ${menuOpen ? "open" : ""}`}>
          <Link
            to="/movies"
            className={`nav-link ${location.pathname === "/movies" ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            Movies
          </Link>

          {isLoggedIn ? (
            <>
              <Link
                to="/bookings"
                className={`nav-link ${location.pathname === "/bookings" ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                My Bookings
              </Link>
              {isAdmin && (
                <Link to="/admin" className="nav-link admin-link" onClick={() => setMenuOpen(false)}>
                  Admin
                </Link>
              )}
              <div className="navbar-user">
                <Link to="/profile" className="user-avatar" onClick={() => setMenuOpen(false)}>
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </Link>
                <span className="user-name">{user?.name?.split(" ")[0]}</span>
                <button className="logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="navbar-auth">
              <Link to="/login" className="btn-login" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="btn-register" onClick={() => setMenuOpen(false)}>
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Hamburger */}
        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;