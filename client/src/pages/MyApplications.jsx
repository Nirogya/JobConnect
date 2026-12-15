import { useEffect, useState } from "react";
import api from "../api/api";

export default function MyApplications() {
  const [apps, setApps] = useState([]);

  useEffect(() => {
    api.get("/applications/mine").then((res) => setApps(res.data));
  }, []);

  return (
    <div style={{ maxWidth: 700, margin: "20px auto", padding: 16 }}>
      <h2>My Applications</h2>
      {apps.length === 0 && <p>You haven't applied to any jobs yet.</p>}
      {apps.map((a) => (
        <div key={a._id} style={{ border: "1px solid #ccc", background: "#fff", padding: 12, marginBottom: 12, borderRadius: 6 }}>
          <h3>{a.job?.title}</h3>
          <p>{a.job?.company} · {a.job?.location}</p>
          <p>Applied on {new Date(a.createdAt).toLocaleDateString()}</p>
        </div>
      ))}
    </div>
  );
}
