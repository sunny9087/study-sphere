// src/app.js
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const authMiddleware = require('./middleware/auth'); // { auth, requireRole } exported
const authRoutes = require("./routes/auth");
const courseRoutes = require("./routes/courses");
const assignmentRoutes = require("./routes/assignments");
const submissionRoutes = require("./routes/submissions");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" })); // for JSON requests
app.use(morgan("dev"));

// serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// attach auth middleware early so req.user is available to routes
app.use(authMiddleware.auth || authMiddleware); // support both exports patterns

// health check
app.get("/api/health", (req, res) => res.json({ ok: true, time: Date.now() }));

// mount routers
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/submissions", submissionRoutes);
 

// generic error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err && err.stack ? err.stack : err);
  res.status(500).json({ error: "Server error", msg: err.message });
});

module.exports = app;
