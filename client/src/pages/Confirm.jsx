import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import api from "../api/api";
import "./Flow.css";

const FIELD_LABELS = {
  title: "Job title",
  company: "Company",
  location: "Location",
  salary: "Salary",
  description: "Description",
  applicationDeadline: "Deadline",
};

const formatValue = (key, value) => {
  if (!value) return "—";
  if (key === "applicationDeadline") return new Date(value).toLocaleString();
  return value;
};

const jobRows = (form, original) =>
  Object.keys(FIELD_LABELS).map((key) => ({
    label: FIELD_LABELS[key],
    value: formatValue(key, form[key]),
    changed: original ? original[key] !== form[key] : false,
  }));

/*
  Every action that needs confirming is described here.
  To add a new confirmation later, add one more entry.
*/
const ACTIONS = {
  "delete-job": {
    icon: "🗑️",
    danger: true,
    title: () => "Delete this job?",
    text: () => "This will permanently remove the job and its applicants' access to it. This cannot be undone.",
    rows: (d) => [
      { label: "Job", value: d.title },
      { label: "Company", value: d.company },
    ],
    confirmLabel: "Yes, delete job",
    cancelTo: () => "/employer-dashboard",
    run: (d) => api.delete(`/jobs/${d.jobId}`),
    success: (d) => ({
      title: "Job deleted",
      message: `"${d.title}" has been removed.`,
      links: [
        { to: "/employer-dashboard", label: "Back to Dashboard", primary: true },
        { to: "/", label: "Browse Jobs" },
      ],
    }),
  },

  "edit-job": {
    icon: "✏️",
    title: () => "Save these changes?",
    text: () => "Please review your changes before saving. Changed fields are marked.",
    rows: (d) => jobRows(d.form, d.original),
    confirmLabel: "Yes, save changes",
    backTo: (d) => ({ to: `/edit-job/${d.jobId}`, state: { draft: d.form } }),
    run: (d) => api.put(`/jobs/${d.jobId}`, d.payload),
    success: (d) => ({
      title: "Job updated",
      message: `"${d.form.title}" has been updated successfully.`,
      links: [
        { to: "/employer-dashboard", label: "Back to Dashboard", primary: true },
        { to: "/", label: "View Jobs" },
      ],
    }),
  },

  "post-job": {
    icon: "📢",
    title: () => "Publish this job?",
    text: () => "Your job will be visible to all job seekers once published.",
    rows: (d) => jobRows(d.form),
    confirmLabel: "Yes, publish job",
    backTo: (d) => ({ to: "/post-job", state: { draft: d.form } }),
    run: (d) => api.post("/jobs", d.payload),
    success: (d) => ({
      title: "Job published!",
      message: `"${d.form.title}" is now live.`,
      links: [
        { to: "/employer-dashboard", label: "Go to Dashboard", primary: true },
        { to: "/post-job", label: "Post Another Job" },
      ],
    }),
  },

  "update-status": {
    icon: "📋",
    danger: (d) => d.status === "Rejected",
    title: (d) => `Mark as ${d.status}?`,
    text: () => "The applicant will see this new status in their account.",
    rows: (d) => [
      { label: "Applicant", value: d.name },
      { label: "Current status", value: d.oldStatus },
      { label: "New status", value: d.status, changed: true },
    ],
    confirmLabel: (d) => `Yes, mark ${d.status}`,
    cancelTo: (d) => `/jobs/${d.jobId}/applicants`,
    run: (d) => api.patch(`/applications/${d.applicationId}/status`, { status: d.status }),
    success: (d) => ({
      title: "Status updated",
      message: `${d.name}'s application is now "${d.status}".`,
      links: [
        { to: `/jobs/${d.jobId}/applicants`, label: "Back to Applicants", primary: true },
        { to: "/employer-dashboard", label: "Dashboard" },
      ],
    }),
  },

  logout: {
    icon: "🚪",
    title: () => "Log out of JobConnect?",
    text: () => "You will need to log in again to apply for jobs or manage postings.",
    rows: () => [],
    confirmLabel: "Yes, log out",
    cancelTo: () => "/",
    run: async () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
    success: () => ({
      title: "You have been logged out",
      message: "See you again soon!",
      links: [
        { to: "/login", label: "Log in Again", primary: true },
        { to: "/", label: "Browse Jobs" },
      ],
    }),
  },
};

const resolve = (value, data) => (typeof value === "function" ? value(data) : value);

export default function Confirm() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  const action = ACTIONS[state?.type];
  if (!action) return <Navigate to="/" replace />;

  const data = state.data || {};
  const rows = action.rows(data);
  const danger = resolve(action.danger, data);
  const back = action.backTo?.(data);

  const confirm = async () => {
    setWorking(true);
    setError("");
    try {
      await action.run(data);
      navigate("/success", { replace: true, state: action.success(data) });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
      setWorking(false);
    }
  };

  return (
    <div className="flow-page">
      <div className="flow-card flow-center">
        <div className={`flow-icon ${danger ? "flow-icon-danger" : "flow-icon-info"}`}>
          {action.icon}
        </div>
        <h1>{action.title(data)}</h1>
        <p>{action.text(data)}</p>

        {rows.length > 0 && (
          <div className="flow-rows flow-left">
            {rows.map((row) => (
              <div key={row.label}>
                <span>{row.label}</span>
                <strong>
                  {row.value}
                  {row.changed && <em className="flow-changed">changed</em>}
                </strong>
              </div>
            ))}
          </div>
        )}

        {error && <div className="flow-error">{error}</div>}

        <div className="flow-actions flow-actions-center">
          <button
            className={`flow-btn ${danger ? "flow-btn-danger" : "flow-btn-primary"}`}
            onClick={confirm}
            disabled={working}
          >
            {working ? "Please wait..." : resolve(action.confirmLabel, data)}
          </button>

          {back ? (
            <button
              className="flow-btn flow-btn-ghost"
              onClick={() => navigate(back.to, { state: back.state })}
              disabled={working}
            >
              ← Go back & edit
            </button>
          ) : (
            <Link to={action.cancelTo(data)} className="flow-btn flow-btn-ghost">
              Cancel
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}