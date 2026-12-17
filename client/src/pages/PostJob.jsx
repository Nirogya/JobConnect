
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import "./PostJob.css";

export default function PostJob() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    description: "",
    salary: "",
    applicationDeadline: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const deadline = new Date(form.applicationDeadline);

    if (!form.applicationDeadline || isNaN(deadline.getTime())) {
      setError("Please select a valid application deadline.");
      return;
    }

    if (deadline <= new Date()) {
      setError("Application deadline must be in the future.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/jobs", {
        ...form,
        applicationDeadline: deadline.toISOString(),
      });

      navigate("/employer-dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to post job. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="post-job-page">
      <div className="post-job-container">
        <h1>Post a New Job</h1>
        <p>Find the right candidate for your organization.</p>

        {error && <div className="post-job-error">{error}</div>}

        <form onSubmit={handleSubmit} className="post-job-form">
          <label>Job Title</label>
          <input
            name="title"
            placeholder="e.g. Full Stack Developer"
            value={form.title}
            onChange={handleChange}
            required
          />

          <label>Company Name</label>
          <input
            name="company"
            placeholder="Enter company name"
            value={form.company}
            onChange={handleChange}
            required
          />

          <label>Job Location</label>
          <input
            name="location"
            placeholder="e.g. Kathmandu, Nepal"
            value={form.location}
            onChange={handleChange}
            required
          />

          <label>Job Description</label>
          <textarea
            name="description"
            placeholder="Describe the role, responsibilities and requirements..."
            rows={6}
            value={form.description}
            onChange={handleChange}
            required
          />

          <label>Salary (Optional)</label>
          <input
            name="salary"
            placeholder="e.g. NPR 30,000 - 50,000"
            value={form.salary}
            onChange={handleChange}
          />

          <label>Application Deadline</label>
          <input
            type="datetime-local"
            name="applicationDeadline"
            value={form.applicationDeadline}
            onChange={handleChange}
            min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 16)}
            required
          />

          <small>
            Applicants will not be able to apply after this date and time.
          </small>

          <button type="submit" disabled={submitting}>
            {submitting ? "Posting..." : "Publish Job"}
          </button>
        </form>
      </div>
    </main>
  );
}
