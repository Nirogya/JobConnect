import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import { downloadCv } from "../api/cv";

export default function Applicants() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [apps, setApps] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadApplicants = async () => {
    try {
      setError("");
      const res = await api.get(`/applications/job/${jobId}`);
      setApps(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load applicants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplicants();
  }, [jobId]);

  // Ask for confirmation before changing a status
  const updateStatus = (app, status) => {
    if (status === (app.status || "Pending")) return;

    navigate("/confirm", {
      state: {
        type: "update-status",
        data: {
          jobId,
          applicationId: app._id,
          name: app.applicant?.name || "Applicant",
          oldStatus: app.status || "Pending",
          status,
        },
      },
    });
  };

  const handleCv = async (app) => {
    try {
      setError("");
      await downloadCv(app._id, app.cv?.filename || "cv");
    } catch {
      setError("Could not download this CV.");
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "30px auto", padding: 16 }}>
      <Link to="/employer-dashboard">← Back to dashboard</Link>

      <h2 style={{ margin: "20px 0" }}>Manage Applicants</h2>

      {loading && <p>Loading applicants...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && apps.length === 0 && <p>No applicants yet.</p>}

      {apps.map((app) => (
        <div
          key={app._id}
          style={{
            background: "white",
            padding: 20,
            marginBottom: 15,
            border: "1px solid #ddd",
            borderRadius: 10,
          }}
        >
          <h3>{app.applicant?.name}</h3>

          <p>{app.applicant?.email}</p>

          <p>Applied on: {new Date(app.createdAt).toLocaleDateString()}</p>

          <p style={{ margin: "8px 0" }}>
            CV:{" "}
            {app.cv?.filename ? (
              <button
                onClick={() => handleCv(app)}
                style={{ padding: "4px 12px", fontSize: 13 }}
              >
                ⬇ Download {app.cv.filename}
              </button>
            ) : (
              <em>Not provided</em>
            )}
          </p>

          {app.message && (
            <p style={{ margin: "8px 0" }}>
              Message: <em>{app.message}</em>
            </p>
          )}

          <p style={{ margin: "12px 0" }}>
            Current status: <strong>{app.status || "Pending"}</strong>
          </p>

          <label>Update application status:</label>

          <select
            value={app.status || "Pending"}
            onChange={(e) => updateStatus(app, e.target.value)}
            style={{
              display: "block",
              marginTop: 8,
              padding: 10,
              width: "100%",
              borderRadius: 6,
            }}
          >
            <option value="Pending">Pending</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      ))}
    </div>
  );
}