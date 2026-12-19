import { useEffect, useState } from "react";
import api from "../api/api";
import { downloadCv } from "../api/cv";

export default function MyApplications() {
  const [apps, setApps] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadApplications = async () => {
      try {
        const res = await api.get("/applications/mine");
        setApps(res.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load your applications"
        );
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, []);

  return (
    <div style={{ maxWidth: 800, margin: "30px auto", padding: 16 }}>
      <h2>My Applications</h2>

      {loading && <p>Loading applications...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && apps.length === 0 && (
        <p>You haven't applied to any jobs yet.</p>
      )}

      {apps.map((app) => (
        <div
          key={app._id}
          style={{
            background: "white",
            padding: 20,
            marginTop: 15,
            border: "1px solid #ddd",
            borderRadius: 10,
          }}
        >
          <h3>{app.job?.title || "Job unavailable"}</h3>

          <p>
            {app.job?.company} · {app.job?.location}
          </p>

          <p>Applied on: {new Date(app.createdAt).toLocaleDateString()}</p>

          <p style={{ marginTop: 8 }}>
            CV:{" "}
            {app.cv?.filename ? (
              <button
                onClick={() =>
                  downloadCv(app._id, app.cv.filename).catch(() =>
                    setError("Could not download your CV.")
                  )
                }
                style={{ padding: "4px 12px", fontSize: 13 }}
              >
                ⬇ {app.cv.filename}
              </button>
            ) : (
              <em>No CV attached</em>
            )}
          </p>

          <p style={{ marginTop: 12 }}>
            Application Status: <strong>{app.status || "Pending"}</strong>
          </p>
        </div>
      ))}
    </div>
  );
}