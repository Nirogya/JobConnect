
import { useState } from "react";
import { Link } from "react-router-dom";
import "./ForgotPassword.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Password recovery is not configured yet. Please try again later.");
  };

  return (
    <div className="forgot-page">
      <div className="forgot-card">
        <Link to="/" className="forgot-brand">
          JobConnect<span>.</span>
        </Link>

        <div className="forgot-icon">🔐</div>

        <h1>Forgot Password?</h1>

        <p>
          Enter your registered email address to begin recovering your account.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit">Continue</button>
        </form>

        <Link to="/login" className="back-login">
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}
