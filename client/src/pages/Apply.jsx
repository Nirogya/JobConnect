import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
import "./Flow.css";

const MAX_SIZE = 2 * 1024 * 1024;
const ALLOWED = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const formatSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function Apply() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [cv, setCv] = useState(null);
  const [message, setMessage] = useState("");
  const [step, setStep] = useState(1); // 1 = fill in, 2 = review & confirm
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    const loadJob = async () => {
      try {
        const res = await api.get(`/jobs/${jobId}`);
        setJob(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load this job");
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [jobId]);

  if (!user || user.role !== "jobseeker") {
    return <Navigate to="/login" replace />;
  }

  const expired =
    job?.applicationDeadline && new Date(job.applicationDeadline) < new Date();

  const handleFile = (e) => {
    const file = e.target.files[0];
    setError("");
    if (!file) return;

    if (!ALLOWED.includes(file.type)) {
      setError("Please upload a PDF, DOC or DOCX file.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("CV is too large. Maximum size is 2 MB.");
      e.target.value = "";
      return;
    }
    setCv(file);
  };

  const goReview = (e) => {
    e.preventDefault();
        if (!cv) {
      setError("Please upload your CV to continue.");
      return;
    }

    if (!message.trim()) {
      setError("Please write a cover message to continue.");
      return;
    }
    setError("");
    setStep(2);
    window.scrollTo(0, 0);
  };

  const submit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const body = new FormData();
      if (cv) body.append("cv", cv);
      body.append("message", message);

      await api.post(`/applications/${jobId}`, body);

      navigate("/success", {
        replace: true,
        state: {
          title: "Application submitted!",
          message: `Your application for "${job.title}" at ${job.company} has been sent.${
            cv ? " Your CV was attached." : ""
          }`,
          links: [
            { to: "/my-applications", label: "View My Applications", primary: true },
            { to: "/", label: "Keep Browsing Jobs" },
          ],
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit application");
      setStep(1);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="flow-loading">Loading job...</p>;

  if (!job) {
    return (
      <div className="flow-page">
        <div className="flow-card">
          <div className="flow-error">{error || "Job not found"}</div>
          <Link to="/" className="flow-btn flow-btn-ghost">← Back to jobs</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flow-page">
      <div className="flow-card flow-wide">
        <div className="flow-steps">
          <span className={step >= 1 ? "on" : ""}>1. Your details</span>
          <span className={step >= 2 ? "on" : ""}>2. Review & confirm</span>
        </div>

        <div className="flow-job">
          <div className="flow-job-logo">{job.company?.charAt(0).toUpperCase()}</div>
          <div>
            <h2>{job.title}</h2>
            <p>{job.company} · 📍 {job.location}</p>
          </div>
        </div>

        {error && <div className="flow-error">{error}</div>}

        {expired ? (
          <>
            <div className="flow-error">
              The application deadline for this job has passed.
            </div>
            <Link to="/" className="flow-btn flow-btn-ghost">← Back to jobs</Link>
          </>
        ) : step === 1 ? (
          <form onSubmit={goReview} className="flow-form">
            <label>
                            Upload your CV <em>(required)</em>
              <div className="flow-upload">
                <input type="file" accept=".pdf,.doc,.docx" onChange={handleFile} />
                <small>PDF, DOC or DOCX · max 2 MB</small>
              </div>
            </label>

            {cv && (
              <div className="flow-file">
                📄 <strong>{cv.name}</strong> <span>({formatSize(cv.size)})</span>
                <button type="button" onClick={() => setCv(null)}>Remove</button>
              </div>
            )}

            <label>
              Cover message <em>(required)</em>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell the employer why you are a good fit..."
                maxLength={1000}
                required
              />
            </label>

            <div className="flow-actions">
              <button type="submit" className="flow-btn flow-btn-primary">
                Review Application →
              </button>
              <Link to="/" className="flow-btn flow-btn-ghost">Cancel</Link>
            </div>
          </form>
        ) : (
          <>
            <h3 className="flow-sub">Please confirm your application</h3>
            <div className="flow-rows">
              <div><span>Applicant</span><strong>{user.name} ({user.email})</strong></div>
              <div><span>Job</span><strong>{job.title}</strong></div>
              <div><span>Company</span><strong>{job.company}</strong></div>
              <div>
                <span>CV</span>
                <strong>{cv ? `${cv.name} (${formatSize(cv.size)})` : "No CV attached"}</strong>
              </div>
              <div><span>Message</span><strong>{message || "—"}</strong></div>
            </div>

            <div className="flow-actions">
              <button
                className="flow-btn flow-btn-primary"
                onClick={submit}
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Confirm & Submit"}
              </button>
              <button
                className="flow-btn flow-btn-ghost"
                onClick={() => setStep(1)}
                disabled={submitting}
              >
                ← Go back & edit
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}