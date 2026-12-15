import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/api";

export default function Applicants() {
  const { jobId } = useParams();
  const [apps, setApps] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/applications/job/${jobId}`)
      .then((res) => setApps(res.data))
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load applicants")
      );
  }, [jobId]);

  return (
    <div style={{ maxWidth: 700, margin: "20px auto", padding: 16 }}>
      <Link to="/">← Back to jobs</Link>
      <h2>Applicants</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {!error && apps.length === 0 && <p>No applicants yet.</p>}
      {apps.map((a) => (
        <div
          key={a._id}
          style={{ border: "1px solid #ccc", padding: 12, marginBottom: 12, borderRadius: 6 }}
        >
          <h3>{a.applicant?.name}</h3>
          <p>{a.applicant?.email}</p>
          <p>Applied on {new Date(a.createdAt).toLocaleDateString()}</p>
        </div>
      ))}
    </div>
  );
}