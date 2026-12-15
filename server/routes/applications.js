const express = require("express");
const Application = require("../models/Application");
const Job = require("../models/Job");
const auth = require("../middleware/auth");

const router = express.Router();

// Job seeker sees their own applications (defined before "/:jobId" routes)
router.get("/mine", auth, async (req, res) => {
  try {
    const apps = await Application.find({ applicant: req.user.id })
      .populate("job")
      .sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Employer sees applicants for one of their jobs
router.get("/job/:jobId", auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not your job" });
    }
    const apps = await Application.find({ job: job._id })
      .populate("applicant", "name email")
      .sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Job seeker applies to a job
router.post("/:jobId", auth, async (req, res) => {
  try {
    if (req.user.role !== "jobseeker") {
      return res.status(403).json({ message: "Only job seekers can apply" });
    }
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const application = await Application.create({
      job: job._id,
      applicant: req.user.id,
      message: req.body.message,
    });
    res.status(201).json(application);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "You already applied to this job" });
    }
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
