
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const loadJobs = async () => {
    try {
      setError("");
      const res = await api.get("/jobs");
      setJobs(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load jobs"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const filteredJobs = jobs.filter((job) => {
    const searchText = search.toLowerCase().trim();
    const locationText = location.toLowerCase().trim();

    const searchableText = [
      job.title,
      job.company,
      job.description,
      job.location,
    ]
      .join(" ")
      .toLowerCase();

    return (
      searchableText.includes(searchText) &&
      job.location.toLowerCase().includes(locationText)
    );
  });

  const handleApply = async (id) => {
    try {
      await api.post(`/applications/${id}`, {});
      alert("Application submitted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Could not apply");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    try {
      await api.delete(`/jobs/${id}`);
      setJobs((previous) =>
        previous.filter((job) => job._id !== id)
      );
      alert("Job deleted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete job");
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
    try {
      await api.put(`/jobs/${id}`, editForm);
      setEditingId(null);
      await loadJobs();
      alert("Job updated successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Could not update job");
    }
  };

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  const clearFilters = () => {
    setSearch("");
    setLocation("");
  };

  return (
    <main style={{
      maxWidth: 1000,
      margin: "30px auto",
      padding: 20,
    }}>
      <h1>Find Your Next Opportunity</h1>

      <p>
        Discover jobs and connect with employers through JobConnect.
      </p>

      {/* Search and filter */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 12,
        margin: "25px 0",
      }}>
        <input
          type="text"
          placeholder="Search job title, company or skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: 12, borderRadius: 8 }}
        />

        <input
          type="text"
          placeholder="Filter by location..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          style={{ padding: 12, borderRadius: 8 }}
        />

        <button onClick={clearFilters}>
          Clear Filters
        </button>
      </div>

      <p>
        Showing <strong>{filteredJobs.length}</strong> of{" "}
        <strong>{jobs.length}</strong> jobs
      </p>

      {loading && <p>Loading jobs...</p>}

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {!loading && !error && filteredJobs.length === 0 && (
        <p>
          {jobs.length === 0
            ? "No jobs available yet."
            : "No matching jobs found. Try another search."}
        </p>
      )}

      {/* Job listings */}
      {filteredJobs.map((job) => {
        const ownerId =
          typeof job.postedBy === "object"
            ? job.postedBy?._id
            : job.postedBy;

        const isOwner = user?.id === ownerId;

        return (
          <div
            key={job._id}
            style={{
              border: "1px solid #ddd",
              borderRadius: 10,
              padding: 20,
              marginBottom: 18,
              background: "#fff",
            }}
          >
            {editingId === job._id ? (
              <div style={{ display: "grid", gap: 10 }}>
                <input
                  name="title"
                  value={editForm.title}
                  onChange={handleEditChange}
                  placeholder="Job title"
                />

                <input
                  name="company"
                  value={editForm.company}
                  onChange={handleEditChange}
                  placeholder="Company"
                />

                <input
                  name="location"
                  value={editForm.location}
                  onChange={handleEditChange}
                  placeholder="Location"
                />

                <textarea
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  rows={4}
                />

                <input
                  name="salary"
                  value={editForm.salary}
                  onChange={handleEditChange}
                  placeholder="Salary"
                />

                <button onClick={() => saveEdit(job._id)}>
                  Save Changes
                </button>

                <button onClick={() => setEditingId(null)}>
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <h2>{job.title}</h2>

                <p><strong>{job.company}</strong></p>

                <p>📍 {job.location}</p>

                {job.salary && (
                  <p>Salary: {job.salary}</p>
                )}

                <p>{job.description}</p>

                {isOwner && (
                  <div style={{
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",
                  }}>
                    <button onClick={() => startEdit(job)}>
                      Edit Job
                    </button>

                    <button onClick={() => handleDelete(job._id)}>
                      Delete Job
                    </button>

                    <Link to={`/jobs/${job._id}/applicants`}>
                      View Applicants
                    </Link>
                  </div>
                )}

                {user?.role === "jobseeker" && (
                  <button onClick={() => handleApply(job._id)}>
                    Apply Now
                  </button>
                )}
              </>
            )}
          </div>
        );
      })}
    </main>
  );
}
