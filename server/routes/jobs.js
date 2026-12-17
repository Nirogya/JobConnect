
const express = require("express");
const Job = require("../models/Job");
const auth = require("../middleware/auth");

const router = express.Router();

// Select allowed job fields
const pick = (body) =>
  Object.fromEntries(
    [
      "title",
      "company",
      "location",
      "description",
      "salary",
      "applicationDeadline",
    ]
      .filter((key) => body[key] !== undefined)
      .map((key) => [key, body[key]])
  );

// Validate application deadline
const validateDeadline = (deadline) => {
  if (!deadline) {
    return "Application deadline is required";
  }

  const date = new Date(deadline);

  if (isNaN(date.getTime())) {
    return "Invalid application deadline";
  }

  if (date <= new Date()) {
    return "Application deadline must be in the future";
  }

  return null;
};

// Get all jobs (public)
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get one job (public)
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create job (employer only)
router.post("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({
        message: "Only employers can post jobs",
      });
    }

    const deadlineError = validateDeadline(req.body.applicationDeadline);

    if (deadlineError) {
      return res.status(400).json({ message: deadlineError });
    }

    const job = await Job.create({
      ...pick(req.body),
      postedBy: req.user.id,
    });

    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update job (owner only)
router.put("/:id", auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not your job" });
    }

    if (req.body.applicationDeadline !== undefined) {
      const deadlineError = validateDeadline(req.body.applicationDeadline);

      if (deadlineError) {
        return res.status(400).json({ message: deadlineError });
      }
    }

    Object.assign(job, pick(req.body));
    await job.save();

    res.json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete job (owner only)
router.delete("/:id", auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not your job" });
    }

    await job.deleteOne();

    res.json({ message: "Job deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
