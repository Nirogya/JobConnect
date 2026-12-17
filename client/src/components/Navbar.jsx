
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
    window.location.reload();
  };

  const initials = user?.name
    ? user.name.charAt(0).toUpperCase()
    : "U";

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">💼</span>
          <span>JobConnect<span className="brand-dot">.</span></span>
        </Link>

        <nav className="navbar-links">
          <Link to="/">Home</Link>
          <Link to="/">Find Jobs</Link>

          {user?.role === "employer" && (
            <>
              <Link to="/employer-dashboard">Dashboard</Link>
              <Link to="/post-job" className="post-job-link">
                + Post a Job
              </Link>
            </>
          )}

          {user?.role === "jobseeker" && (
            <Link to="/my-applications">My Applications</Link>
          )}
        </nav>

        <div className="navbar-actions">
          {user ? (
            <details className="profile-menu">
              <summary className="profile-trigger">
                <span className="profile-avatar">{initials}</span>
                <span className="profile-info">
                  <strong>{user.name}</strong>
                  <small>{user.role}</small>
                </span>
                <span className="profile-arrow">⌄</span>
              </summary>

              <div className="profile-dropdown">
                <div className="dropdown-user">
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </div>

                <div className="dropdown-divider"></div>

                {user.role === "employer" ? (
                  <Link to="/employer-dashboard">My Dashboard</Link>
                ) : (
                  <Link to="/my-applications">My Applications</Link>
                )}

                <button onClick={logout} className="dropdown-logout">
                  ↪ Logout
                </button>
              </div>
            </details>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="login-link">Login</Link>
              <Link to="/register" className="register-link">
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
