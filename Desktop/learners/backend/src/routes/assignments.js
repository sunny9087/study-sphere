// src/routes/assignments.js
const express = require("express");
const router = express.Router();

const { Assignment, Course, User } = require("../models");

// import auth helpers (our middleware exports { auth, requireRole })
let auth = (req, res, next) => next();
let requireRole = (r) => (req, res, next) => next();
try {
  const mw = require("../middleware/auth");
  // if the module exports the functions as properties, use them
  if (mw && typeof mw === "object") {
    auth = mw.auth || auth;
    requireRole = mw.requireRole || requireRole;
  } else if (typeof mw === "function") {
    // in case middleware exports a single function, use it as auth
    auth = mw;
  }
} catch (e) {
  console.warn("auth middleware not found or failed to load; routes requiring auth will be no-op. Error:", e && e.message);
}

// helper to check model
const isModel = (m) => m && typeof m.findAll === "function";

/**
 * GET /api/assignments
 * public list of assignments (optionally for a course ?courseId=)
 */
router.get("/", async (req, res) => {
  try {
    if (!isModel(Assignment)) return res.status(500).json({ msg: "Assignment model not available" });

    const where = {};
    if (req.query.courseId) where.courseId = parseInt(req.query.courseId, 10);

    const include = [];
    if (isModel(Course) && Assignment.associations && Assignment.associations.course) {
      include.push({ model: Course, as: "course" });
    } else if (isModel(Course)) {
      include.push({ model: Course });
    }
    if (isModel(User) && Assignment.associations && Assignment.associations.teacher) {
      include.push({ model: User, as: "teacher", attributes: ["id", "name", "email", "role"] });
    }

    const list = await Assignment.findAll({ where, include: include.filter(Boolean), order: [["createdAt", "DESC"]] });
    res.json(list);
  } catch (err) {
    console.error("GET /api/assignments error:", err && err.stack ? err.stack : err);
    res.status(500).json({ msg: "Server error" });
  }
});

/**
 * POST /api/assignments
 * create assignment — teacher/admin only
 * body: { title, description, dueDate, courseId }
 */
router.post("/", auth, requireRole(["teacher", "admin"]), async (req, res) => {
  try {
    if (!isModel(Assignment)) return res.status(500).json({ msg: "Assignment model not available" });
    const { title, description, dueDate, courseId } = req.body;
    if (!title || !courseId) return res.status(400).json({ msg: "title and courseId required" });

    // (optional) check that course exists and teacher owns it - can be added here

    const a = await Assignment.create({
      title,
      description: description || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      courseId: parseInt(courseId, 10),
      teacherId: req.user && req.user.id ? req.user.id : null,
    });

    const withRelations = await Assignment.findByPk(a.id, {
      include: [
        (Assignment.associations && Assignment.associations.course) ? { model: Course, as: "course" } : isModel(Course) ? { model: Course } : null,
        (Assignment.associations && Assignment.associations.teacher) ? { model: User, as: "teacher", attributes: ["id", "name", "email", "role"] } : null,
      ].filter(Boolean)
    });

    res.status(201).json(withRelations || a);
  } catch (err) {
    console.error("POST /api/assignments error:", err && err.stack ? err.stack : err);
    res.status(500).json({ msg: "Server error" });
  }
});

/**
 * GET /api/assignments/:id
 */
router.get("/:id", async (req, res) => {
  try {
    if (!isModel(Assignment)) return res.status(500).json({ msg: "Assignment model not available" });
    const id = parseInt(req.params.id, 10);
    const include = [];
    if (isModel(Course) && Assignment.associations && Assignment.associations.course) include.push({ model: Course, as: "course" });
    else if (isModel(Course)) include.push({ model: Course });
    if (isModel(User) && Assignment.associations && Assignment.associations.teacher) include.push({ model: User, as: "teacher", attributes: ["id", "name", "email", "role"] });

    const a = await Assignment.findByPk(id, { include: include.filter(Boolean) });
    if (!a) return res.status(404).json({ msg: "Assignment not found" });
    res.json(a);
  } catch (err) {
    console.error("GET /api/assignments/:id error:", err && err.stack ? err.stack : err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
