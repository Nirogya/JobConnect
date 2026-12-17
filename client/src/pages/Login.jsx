
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [captcha, setCaptcha] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!captcha) {
      setError("Please complete CAPTCHA verification.");
      return;
    }

    try {
      const res = await api.post("/auth/login", form);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      if (res.data.user.role === "employer") {
        navigate("/employer-dashboard");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    }
  };

  return (
    <div className="login-page">
      <section className="login-section">
        <div className="login-card">
          <Link to="/" className="login-brand">
            JobConnect<span>.</span>
          </Link>

          <p className="login-subtitle">WELCOME BACK</p>
          <h1>Sign in to your account</h1>
          <p className="login-description">
            Connect with opportunities and build your future.
          </p>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label>Email address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <div className="password-heading">
              <label>Password</label>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            <div className="password-input">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="show-password"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label className="captcha-box">
              <input
                type="checkbox"
                checked={captcha}
                onChange={(e) => setCaptcha(e.target.checked)}
              />
              <span>I'm not a robot</span>
              <span className="captcha-icon">✓</span>
            </label>

            <button type="submit" className="login-button">
              Sign In →
            </button>
          </form>

          <p className="register-text">
            Don't have an account? <Link to="/register">Create account</Link>
          </p>
        </div>
      </section>

      <section className="extreme-section">
        <div className="extreme-glow"></div>
        <div className="extreme-content">
          <span className="extreme-tag">A NEW EXPERIENCE IS COMING</span>
          <h2>COMING<br />SOON!!!!</h2>
          <div className="drink-can">
            <span>EXTREME</span>
            <strong>ENERGY</strong>
            <small>UNLEASH YOUR ENERGY</small>
          </div>
          <h3>EXTREME ENERGY DRINK</h3>
          <p>Get ready. Something powerful is on its way.</p>
          <span className="extreme-footer">STAY TUNED • STAY EXTREME</span>
        </div>
      </section>
    </div>
  );
}
