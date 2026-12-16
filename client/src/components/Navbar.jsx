
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
    window.location.reload();
  };

  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: 16,
        borderBottom: "1px solid #ccc",
        flexWrap: "wrap",
      }}
    >
      <Link to="/">Jobs</Link>

      {user?.role === "employer" && (
        <>
          <Link to="/employer-dashboard">
            Employer Dashboard
          </Link>

          <Link to="/post-job">
            Post a Job
          </Link>
        </>
      )}

      {user?.role === "jobseeker" && (
        <Link to="/my-applications">
          My Applications
        </Link>
      )}

      <span style={{ marginLeft: "auto" }}>
        {user ? (
          <>
            {user.name} ({user.role}){" "}
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            {" | "}
            <Link to="/register">Register</Link>
          </>
        )}
      </span>
    </nav>
  );
}
