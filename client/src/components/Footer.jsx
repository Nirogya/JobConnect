
import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-about">
          <Link to="/" className="footer-logo">
            💼 JobConnect<span>.</span>
          </Link>

          <p>
            Connecting talented people with meaningful career
            opportunities. Discover jobs, build your career,
            and find the right talent with JobConnect.
          </p>

          <div className="footer-socials">
            <a href="https://www.facebook.com/" target="_blank"
              rel="noreferrer">Facebook</a>
            <a href="https://www.linkedin.com/" target="_blank"
              rel="noreferrer">LinkedIn</a>
            <a href="https://www.instagram.com/" target="_blank"
              rel="noreferrer">Instagram</a>
          </div>
        </div>

        <div className="footer-column">
          <h3>For Job Seekers</h3>
          <Link to="/">Browse Jobs</Link>
          <Link to="/my-applications">My Applications</Link>
          <Link to="/register">Create Account</Link>
        </div>

        <div className="footer-column">
          <h3>For Employers</h3>
          <Link to="/post-job">Post a Job</Link>
          <Link to="/employer-dashboard">Employer Dashboard</Link>
          <Link to="/register">Join JobConnect</Link>
        </div>

        <div className="footer-column">
          <h3>Account</h3>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/forgot-password">Forgot Password</Link>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} JobConnect. All rights reserved.</p>
        <p>Designed with care for better career opportunities.</p>
      </div>
    </footer>
  );
}
