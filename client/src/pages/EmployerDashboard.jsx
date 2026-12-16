
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

export default function EmployerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [applicantCounts, setApplicantCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const userId =
  user?.id ||
  user?._id ||
  user?.userId;

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const jobsResponse = await api.get("/jobs");
const myJobs = jobsResponse.data.filter((job) => {
  const ownerId =
    typeof job.postedBy === "object"
      ? job.postedBy?._id || job.postedBy?.id
      : job.postedBy;

  return (
    ownerId &&
    userId &&
    String(ownerId).trim() === String(userId).trim()
  );
});

        setJobs(myJobs);

        const counts = {};

        await Promise.all(
          myJobs.map(async (job) => {
            try {
              const response = await api.get(
                `/applications/job/${job._id}`
              );

              counts[job._id] = response.data.length;
            } catch (err) {
              counts[job._id] = null;
            }
          })
        );

        setApplicantCounts(counts);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load employer dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadDashboard();
    } else {
      setError("Please log in to access your dashboard.");
      setLoading(false);
    }
  }, [userId]);

  const totalApplicants = Object.values(applicantCounts)
    .reduce((total, count) => total + (count ?? 0), 0);

  const handleDelete = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/jobs/${jobId}`);

      setJobs((previous) =>
        previous.filter((job) => job._id !== jobId)
      );

      setApplicantCounts((previous) => {
        const updated = { ...previous };
        delete updated[jobId];
        return updated;
      });

      alert("Job deleted successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to delete job"
      );
    }
  };

  if (loading) {
    return <p style={{ textAlign: "center", margin: 40 }}>
      Loading dashboard...
    </p>;
  }

  return (
    <main style={{
      maxWidth: 1100,
      margin: "35px auto",
      padding: 20,
    }}>
      <h1>Employer Dashboard</h1>

      <p>
        Welcome, {user?.name || "Employer"}!
        Manage your job postings and applicants here.
      </p>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {!error && (
        <>
          {/* Statistics */}
          <div style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 20,
            margin: "30px 0",
          }}>
            <div style={{
              padding: 25,
              background: "#eaf2ff",
              borderRadius: 12,
            }}>
              <h3>Total Jobs Posted</h3>
              <h1>{jobs.length}</h1>
            </div>

            <div style={{
              padding: 25,
              background: "#e9f9ef",
              borderRadius: 12,
            }}>
              <h3>Total Applicants</h3>
              <h1>{totalApplicants}</h1>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            marginBottom: 30,
          }}>
            <Link to="/post-job">
              <button>+ Post a New Job</button>
            </Link>

            <Link to="/">
              <button>Browse All Jobs</button>
            </Link>
          </div>

          {/* Posted Jobs */}
          <h2>My Posted Jobs</h2>

          {jobs.length === 0 ? (
            <p>
              You have not posted any jobs yet.
            </p>
          ) : (
            jobs.map((job) => (
              <div
                key={job._id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: 12,
                  padding: 22,
                  marginBottom: 18,
                  background: "white",
                }}
              >
                <h3>{job.title}</h3>

                <p>
                  <strong>{job.company}</strong>
                </p>

                <p>📍 {job.location}</p>

                {job.salary && (
                  <p>Salary: {job.salary}</p>
                )}

                <p>
                  Applicants:{" "}
                  <strong>
                    {applicantCounts[job._id] === undefined
                      ? "Loading..."
                      : applicantCounts[job._id] === null
                      ? "Unavailable"
                      : applicantCounts[job._id]}
                  </strong>
                </p>

                <div style={{
                  display: "flex",
                  gap: 12,
                  flexWrap: "wrap",
                  marginTop: 15,
                }}>
                  <Link
                    to={`/jobs/${job._id}/applicants`}
                  >
                    <button>View Applicants</button>
                  </Link>

                  <Link to="/">
                    <button>Edit Job</button>
                  </Link>

                  <button
                    onClick={() => handleDelete(job._id)}
                    style={{
                      background: "#dc3545",
                      color: "white",
                    }}
                  >
                    Delete Job
                  </button>
                </div>
              </div>
            ))
          )}
        </>
      )}
    </main>
  );
}
