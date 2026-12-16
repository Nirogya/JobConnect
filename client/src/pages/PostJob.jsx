import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    description: "",
    salary: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/jobs", form);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: "30px auto", padding: 16 }}>
      <h2>Post a Job</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10 }}>
        <input name="title" placeholder="Job title" value={form.title} onChange={handleChange} required />
        <input name="company" placeholder="Company" value={form.company} onChange={handleChange} required />
        <input name="location" placeholder="Location" value={form.location} onChange={handleChange} required />
        <textarea name="description" placeholder="Description" rows={5} value={form.description} onChange={handleChange} required />
        <input name="salary" placeholder="Salary (optional)" value={form.salary} onChange={handleChange} />
        <button type="submit">Post Job</button>
      </form>
    </div>
  );
}