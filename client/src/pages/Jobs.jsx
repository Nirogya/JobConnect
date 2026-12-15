import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const loadJobs = () => api.get("/jobs").then((res) => setJobs(res.data));

  useEffect(() => {
    loadJobs();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this job?")) return;
    await api.delete(`/jobs/${id}`);
    loadJobs();
  };

  const handleApply = async (id) => {
    try {
      await api.post(`/applications/${id}`, {});
      alert("Application sent!");
    } catch (err) {
      alert(err.response?.data?.message || "Could not apply");
    }
  };

  const startEdit = (job) => {
    setEditingId(job._id);
    setEditForm({
      title: job.title,
      company: job.company,
      location: job.location,
      description: job.description,
      salary: job.salary || "",
    });
  };

  const saveEdit = async (id) => {
    await api.put(`/jobs/${id}`, editForm);
    setEditingId(null);
    loadJobs();
  };

  const handleEditChange = (e) => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  return (
    <div style={{ maxWidth: 700, margin: "20px auto", padding: 16 }}>
      <h1>JobConnect</h1>
      {jobs.length === 0 && <p>No jobs yet.</p>}
      {jobs.map((job) => (
        <div key={job._id} style={{ border: "1px solid #ccc", background: "#fff", padding: 12, marginBottom: 12, borderRadius: 6 }}>
          {editingId === job._id ? (
            <div style={{ display: "grid", gap: 8 }}>
              <input name="title" value={editForm.title} onChange={handleEditChange} />
              <input name="company" value={editForm.company} onChange={handleEditChange} />
              <input name="location" value={editForm.location} onChange={handleEditChange} />
              <textarea name="description" rows={4} value={editForm.description} onChange={handleEditChange} />
              <input name="salary" value={editForm.salary} onChange={handleEditChange} />
              <div>
                <button onClick={() => saveEdit(job._id)}>Save</button>{" "}
                <button onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            </div>
          ) : (
            <>
              <h3>{job.title}</h3>
              <p>{job.company} · {job.location}</p>
              <p>{job.description}</p>
              {job.salary && <p>Salary: {job.salary}</p>}
              {user?.id === job.postedBy && (
                <div>
                  <button onClick={() => startEdit(job)}>Edit</button>{" "}
                  <button onClick={() => handleDelete(job._id)}>Delete</button>{" "}
                  <Link to={`/jobs/${job._id}/applicants`}>View Applicants</Link>
                </div>
              )}
              {user?.role === "jobseeker" && (
                <button onClick={() => handleApply(job._id)}>Apply</button>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
