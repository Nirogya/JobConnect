import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
import "./EditJob.css";

const toLocalDateTime = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) return "";

  const localDate = new Date(
    parsedDate.getTime() - parsedDate.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
};

const getMinimumDeadline = () => {
  const now = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000
  );

  return now.toISOString().slice(0, 16);
};

export default function EditJob() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [original, setOriginal] = useState(null);
  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    description: "",
    applicationDeadline: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadJob = async () => {
      try {
        const response = await api.get(`/jobs/${jobId}`);
        const job = response.data;

        const user = JSON.parse(localStorage.getItem("user") || "null");
        const userId = user?.id || user?._id || user?.userId;

        const ownerId =
          typeof job.postedBy === "object"
            ? job.postedBy?._id || job.postedBy?.id
            : job.postedBy;

        if (!userId || String(ownerId) !== String(userId)) {
          setError("You are not authorized to edit this job.");
          return;
        }

        const loaded = {
          title: job.title || "",
          company: job.company || "",
          location: job.location || "",
          salary: job.salary || "",
          description: job.description || "",
          applicationDeadline: toLocalDateTime(
            job.applicationDeadline
          ),
        };

        setOriginal(loaded);
        // If the user came back from the confirm page, keep their edits
        setForm(location.state?.draft || loaded);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load job details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [jobId]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const deadline = new Date(form.applicationDeadline);

    if (
      !form.applicationDeadline ||
      isNaN(deadline.getTime())
    ) {
      setError("Please select a valid application deadline.");
      return;
    }

    if (deadline <= new Date()) {
      setError("Application deadline must be in the future.");
      return;
    }

    // Go to the confirmation page instead of saving straight away
    navigate("/confirm", {
      state: {
        type: "edit-job",
        data: {
          jobId,
          form,
          original,
          payload: {
            ...form,
            applicationDeadline: deadline.toISOString(),
          },
        },
      },
    });
  };

  if (loading) {
    return <div className="edit-job-message">Loading job details...</div>;
  }

  if (error && !form.title) {
    return (
      <div className="edit-job-message">
        <p>{error}</p>
        <Link to="/employer-dashboard">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <main className="edit-job-page">
      <div className="edit-job-card">
        <Link to="/employer-dashboard" className="edit-back-link">
          ← Back to Dashboard
        </Link>

        <div className="edit-job-heading">
          <span className="edit-job-icon">✏️</span>
          <h1>Edit Job Posting</h1>
          <p>Update your job details and keep applicants informed.</p>
        </div>

        {error && <div className="edit-job-error">{error}</div>}

        <form onSubmit={handleSubmit} className="edit-job-form">
          <label>
            Job Title
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Full Stack Developer"
              required
            />
          </label>

          <label>
            Company Name
            <input
              name="company"
              value={form.company}
              onChange={handleChange}
              placeholder="Enter company name"
              required
            />
          </label>

          <label>
            Location
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Kathmandu, Nepal"
              required
            />
          </label>

          <label>
            Salary
            <input
              name="salary"
              value={form.salary}
              onChange={handleChange}
              placeholder="e.g. NPR 30,000 - 50,000"
            />
          </label>

          <label>
            Job Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the job responsibilities and requirements..."
              rows={6}
              required
            />
          </label>

          <label>
            Application Deadline
            <input
              type="datetime-local"
              name="applicationDeadline"
              value={form.applicationDeadline}
              onChange={handleChange}
              min={getMinimumDeadline()}
              required
            />
          </label>

          <small>
            Applicants cannot apply after this date and time.
          </small>

          <div className="edit-job-actions">
            <button type="submit" disabled={saving}>
              {saving ? "Please wait..." : "Review Changes"}
            </button>

            <Link to="/employer-dashboard">Cancel</Link>
          </div>
        </form>
      </div>
    </main>
  );
}