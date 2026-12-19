const express = require("express");
const multer = require("multer");
const Application = require("../models/Application");
const Job = require("../models/Job");
const auth = require("../middleware/auth");

const router = express.Router();

// CV upload settings: memory storage, max 2 MB, PDF/DOC/DOCX only
const ALLOWED_CV_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_CV_TYPES.includes(file.mimetype)) {
      return cb(new Error("CV must be a PDF, DOC or DOCX file"));
    }
    cb(null, true);
  },
});

const handleCvUpload = (req, res, next) => {
  upload.single("cv")(req, res, (err) => {
    if (!err) return next();
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "CV is too large. Maximum size is 2 MB"
        : err.message;
    res.status(400).json({ message });
  });
};

// Job seeker applies for a job (with optional CV)
router.post("/:jobId", auth, handleCvUpload, async (req, res) => {
  try {
        if (!req.file) {
      return res.status(400).json({ message: "Please upload your CV" });
    }

    if (!req.body.message || !req.body.message.trim()) {
      return res.status(400).json({ message: "Cover message is required" });
    }

    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.applicationDeadline && new Date(job.applicationDeadline) < new Date()) {
      return res.status(400).json({
        message: "The application deadline for this job has passed",
      });
    }

    const application = await Application.create({
      job: job._id,
      applicant: req.user.id,
      message: req.body.message,
      cv: req.file
        ? {
            filename: req.file.originalname,
            contentType: req.file.mimetype,
            size: req.file.size,
            data: req.file.buffer,
          }
        : undefined,
    });

    res.status(201).json({
      _id: application._id,
      job: application.job,
      status: application.status,
      cvFilename: application.cv?.filename || null,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "You already applied to this job" });
    }
    res.status(500).json({ message: err.message });
  }
});

// Job seeker views their applications
router.get("/mine", auth, async (req, res) => {
  try {
    const apps = await Application.find({ applicant: req.user.id })
      .select("-cv.data")
      .populate("job")
      .sort({ createdAt: -1 });

    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Employer views applicants
router.get("/job/:jobId", auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not your job" });
    }

    const apps = await Application.find({ job: job._id })
      .select("-cv.data")
      .populate("applicant", "name email")
      .sort({ createdAt: -1 });

    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Download a CV (the applicant, or the employer who owns the job)
router.get("/:applicationId/cv", auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.applicationId);

    if (!application || !application.cv?.data) {
      return res.status(404).json({ message: "No CV found for this application" });
    }

    const job = await Job.findById(application.job);
    const isApplicant = application.applicant.toString() === req.user.id;
    const isOwner = job && job.postedBy.toString() === req.user.id;

    if (!isApplicant && !isOwner) {
      return res.status(403).json({ message: "You cannot access this CV" });
    }

    res.set({
      "Content-Type": application.cv.contentType,
      "Content-Disposition": `attachment; filename="${encodeURIComponent(application.cv.filename)}"`,
    });
    res.send(application.cv.data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Employer updates application status
router.patch("/:applicationId/status", auth, async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({
        message: "Only employers can update application status",
      });
    }

    const allowedStatuses = ["Pending", "Reviewed", "Accepted", "Rejected"];
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid application status" });
    }

    const application = await Application.findById(req.params.applicationId);

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    const job = await Job.findById(application.job);

    if (!job || job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "You cannot update this application" });
    }

    application.status = status;
    await application.save();

    res.json({
      message: "Application status updated successfully",
      application,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;