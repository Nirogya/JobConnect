import { Link, Navigate, useLocation } from "react-router-dom";
import "./Flow.css";

// Shown after any completed action (apply, edit, delete, post, status change, logout)
export default function Success() {
  const { state } = useLocation();

  if (!state?.title) return <Navigate to="/" replace />;

  return (
    <div className="flow-page">
      <div className="flow-card flow-center">
        <div className="flow-icon flow-icon-success">✓</div>
        <h1>{state.title}</h1>
        <p>{state.message}</p>

        <div className="flow-actions flow-actions-center">
          {(state.links || [{ to: "/", label: "Go Home", primary: true }]).map(
            (link) => (
              <Link
                key={link.to + link.label}
                to={link.to}
                className={`flow-btn ${link.primary ? "flow-btn-primary" : "flow-btn-ghost"}`}
              >
                {link.label}
              </Link>
            )
          )}
        </div>
      </div>
    </div>
  );
}