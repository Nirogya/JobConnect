
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/api";

export default function Applicants() {
  const { jobId } = useParams();

  const [apps, setApps] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadApplicants = async () => {
    try {
      setError("");
      const res = await api.get(`/applications/job/${jobId}`);
      setApps(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load applicants"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplicants();
  }, [jobId]);

  const updateStatus = async (applicationId, status) => {
    try {
      await api.patch(
        `/applications/${applicationId}/status`,
        { status }
      );

      setApps((previous) =>
        previous.map((app) =>
          app._id === applicationId
            ? { ...app, status }
            : app
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Could not update application status"
      );
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "30px auto", padding: 16 }}>
      <Link to="/">← Back to jobs</Link>

      <h2 style={{ margin: "20px 0" }}>Manage Applicants</h2>

      {loading && <p>Loading applicants...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && apps.length === 0 && (
        <p>No applicants yet.</p>
      )}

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

          <p>
            Applied on:{" "}
            {new Date(app.createdAt).toLocaleDateString()}
          </p>

          <p style={{ margin: "12px 0" }}>
            Current status: <strong>{app.status || "Pending"}</strong>
          </p>

          <label>Update application status:</label>

          <select
            value={app.status || "Pending"}
            onChange={(e) =>
              updateStatus(app._id, e.target.value)
            }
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
