
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "jobseeker",
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [captcha, setCaptcha] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (form.password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!captcha) {
      setError("Please complete CAPTCHA verification.");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/auth/register", form);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      if (res.data.user.role === "employer") {
        navigate("/employer-dashboard");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <section className="register-section">
        <div className="register-card">

          <Link to="/" className="register-brand">
            JobConnect<span>.</span>
          </Link>

          <p className="register-subtitle">JOIN OUR COMMUNITY</p>

          <h1>Create your account</h1>

          <p className="register-description">
            Start connecting with opportunities today.
          </p>

          {error && <div className="register-error">{error}</div>}

          <form onSubmit={handleSubmit}>

            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <label>Password</label>
            <div className="register-password">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={handleChange}
                required
                minLength={8}
              />

              <button
                type="button"
                className="register-show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label>Confirm Password</label>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <label>Register As</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              <option value="jobseeker">Job Seeker</option>
              <option value="employer">Employer</option>
            </select>

            <label className="register-captcha">
              <input
                type="checkbox"
                checked={captcha}
                onChange={(e) => setCaptcha(e.target.checked)}
              />
              <span>I'm not a robot</span>
              <span className="register-captcha-icon">✓</span>
            </label>

            <button
              type="submit"
              className="register-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account →"}
            </button>

          </form>

          <p className="register-login-text">
            Already have an account?{" "}
            <Link to="/login">Sign in</Link>
          </p>

        </div>
      </section>

      <section className="register-extreme-section">
        <div className="register-extreme-content">

          <span className="register-extreme-tag">
            A NEW EXPERIENCE IS COMING
          </span>

          <h2>COMING<br />SOON!!!!</h2>

          <div className="register-drink-can">
            <span>EXTREME</span>
            <strong>ENERGY</strong>
            <small>UNLEASH YOUR ENERGY</small>
          </div>

          <h3>EXTREME ENERGY DRINK</h3>

          <p>Get ready. Something powerful is on its way.</p>

          <span className="register-extreme-footer">
            STAY TUNED • STAY EXTREME
          </span>

        </div>
      </section>
    </div>
  );
}
