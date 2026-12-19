import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import "./Jobs.css";

const CATEGORIES = [
  { icon: "💻", label: "IT & Software", term: "developer" },
  { icon: "📈", label: "Marketing", term: "marketing" },
  { icon: "🏦", label: "Banking & Finance", term: "finance" },
  { icon: "🎓", label: "Teaching", term: "teacher" },
  { icon: "🩺", label: "Health", term: "health" },
  { icon: "🎨", label: "Design", term: "designer" },
  { icon: "🏗️", label: "Engineering", term: "engineer" },
  { icon: "🤝", label: "Sales", term: "sales" },
];

const COLORS = ["#3478f6", "#7555d9", "#0e9f6e", "#e8590c", "#d6336c", "#0c8599"];

const colorFor = (text = "") =>
  COLORS[(text.charCodeAt(0) || 0) % COLORS.length];

const daysAgo = (date) => {
  if (!date) return "";
  const diff = Math.floor((Date.now() - new Date(date)) / 86400000);
  if (diff <= 0) return "Today";
  if (diff === 1) return "1 day ago";
  return `${diff} days ago`;
};

const deadlineInfo = (date) => {
  if (!date) return null;
  const left = Math.ceil((new Date(date) - Date.now()) / 86400000);
  if (left < 0) return { text: "Expired", cls: "expired" };
  if (left === 0) return { text: "Closes today", cls: "urgent" };
  if (left <= 3) return { text: `${left} day(s) left`, cls: "urgent" };
  return { text: `${left} days left`, cls: "" };
};

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const loadJobs = async () => {
    try {
      setError("");
      const res = await api.get("/jobs");
      setJobs(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load jobs");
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
    const searchable = [job.title, job.company, job.description, job.location]
      .join(" ")
      .toLowerCase();
    return (
      searchable.includes(searchText) &&
      (job.location || "").toLowerCase().includes(locationText)
    );
  });

  const companyCount = new Set(jobs.map((j) => j.company)).size;

  const clearFilters = () => {
    setSearch("");
    setLocation("");
  };

  return (
    <div className="jobs-page">
      {/* HERO */}
      <section className="jp-hero">
        <div className="jp-container">
          <span className="jp-badge">🇳🇵 Nepal's growing job portal</span>
          <h1>
            Find the job that <span>fits your life</span>
          </h1>
          <p>
            Search jobs from top companies and apply in one click with
            JobConnect.
          </p>

          <div className="jp-search">
            <div className="jp-field">
              <span>🔍</span>
              <input
                type="text"
                placeholder="Job title, company or skills"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="jp-field">
              <span>📍</span>
              <input
                type="text"
                placeholder="Location (e.g. Kathmandu)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <a href="#job-list" className="jp-search-btn">
              Search Jobs
            </a>
          </div>

          <div className="jp-popular">
            <b>Popular:</b>
            {["Developer", "Marketing", "Accountant", "Designer"].map((t) => (
              <button key={t} onClick={() => setSearch(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="jp-container jp-stats">
        <div>
          <strong>{jobs.length}+</strong>
          <span>Live Jobs</span>
        </div>
        <div>
          <strong>{companyCount}+</strong>
          <span>Companies Hiring</span>
        </div>
        <div>
          <strong>Free</strong>
          <span>For Job Seekers</span>
        </div>
        <div>
          <strong>1-Click</strong>
          <span>Apply</span>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="jp-container jp-section">
        <h2>Browse by Category</h2>
        <div className="jp-categories">
          {CATEGORIES.map((c) => (
            <button
              key={c.label}
              className="jp-cat"
              onClick={() => {
                setSearch(c.term);
                document
                  .getElementById("job-list")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <span className="jp-cat-icon">{c.icon}</span>
              {c.label}
            </button>
          ))}
        </div>
      </section>

      {/* JOB LIST */}
      <section className="jp-container jp-section" id="job-list">
        <div className="jp-list-head">
          <div>
            <h2>Latest Jobs</h2>
            <p>
              Showing <strong>{filteredJobs.length}</strong> of{" "}
              <strong>{jobs.length}</strong> jobs
            </p>
          </div>
          {(search || location) && (
            <button className="jp-clear" onClick={clearFilters}>
              ✕ Clear filters
            </button>
          )}
        </div>

        {loading && <p className="jp-msg">Loading jobs...</p>}
        {error && <p className="jp-msg jp-error">{error}</p>}
        {!loading && !error && filteredJobs.length === 0 && (
          <p className="jp-msg">
            {jobs.length === 0
              ? "No jobs available yet."
              : "No matching jobs found. Try another search."}
          </p>
        )}

        <div className="jp-grid">
          {filteredJobs.map((job) => {
            const ownerId =
              typeof job.postedBy === "object" ? job.postedBy?._id : job.postedBy;
            const isOwner = user?.id === ownerId;
            const deadline = deadlineInfo(job.applicationDeadline);

            return (
              <article className="jp-card" key={job._id}>
                <div className="jp-card-top">
                  <div
                    className="jp-logo"
                    style={{ background: colorFor(job.company) }}
                  >
                    {(job.company || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="jp-card-title">
                    <h3>{job.title}</h3>
                    <p>{job.company}</p>
                  </div>
                </div>

                <div className="jp-tags">
                  <span>📍 {job.location}</span>
                  {job.salary && <span>💰 {job.salary}</span>}
                  {deadline && (
                    <span className={`jp-deadline ${deadline.cls}`}>
                      ⏳ {deadline.text}
                    </span>
                  )}
                </div>

                <p className="jp-desc">{job.description}</p>

                <div className="jp-card-foot">
                  <small>{daysAgo(job.createdAt)}</small>

                  <div className="jp-actions">
                    {isOwner && (
                      <>
                        <Link to={`/edit-job/${job._id}`} className="jp-btn-ghost">
                          Edit
                        </Link>
                        <Link
                          to={`/jobs/${job._id}/applicants`}
                          className="jp-btn-ghost"
                        >
                          Applicants
                        </Link>
                        <Link
                          to="/confirm"
                          state={{
                            type: "delete-job",
                            data: {
                              jobId: job._id,
                              title: job.title,
                              company: job.company,
                            },
                          }}
                          className="jp-btn-danger"
                        >
                          Delete
                        </Link>
                      </>
                    )}

                    {user?.role === "jobseeker" && (
                      deadline?.cls === "expired" ? (
                        <span className="jp-btn-apply jp-btn-disabled">Closed</span>
                      ) : (
                        <Link to={`/jobs/${job._id}/apply`} className="jp-btn-apply">
                          Apply Now
                        </Link>
                      )
                    )}

                    {!user && (
                      <Link to="/login" className="jp-btn-apply">
                        Login to Apply
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* EMPLOYER CTA */}
      {user?.role !== "jobseeker" && (
        <section className="jp-container">
          <div className="jp-cta">
            <div>
              <h2>Hiring? Reach the right talent fast.</h2>
              <p>Post a job in minutes and manage applicants in one place.</p>
            </div>
            <Link to={user?.role === "employer" ? "/post-job" : "/register"}>
              Post a Job
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}