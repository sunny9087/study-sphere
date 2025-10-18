// src/routes/courses.js
const express = require('express');
const router = express.Router();

let models;
try {
  models = require('../models'); // your src/models/index.js
} catch (e) {
  console.error('Failed to require ../models:', e);
  router.get('/', (req, res) => res.status(500).json({ msg: 'Models not available', error: e.message }));
  module.exports = router;
  return;
}

const { Course, Enrollment, Assignment, User, Sequelize } = models;

// auth middleware loader (best-effort)
let auth = (req, res, next) => next();
let requireRole = (roles = []) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ msg: 'Unauthorized' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ msg: 'Forbidden' });
  next();
};
try {
  const am = require('../middleware/auth');
  if (typeof am === 'function') auth = am;
  else if (am && typeof am.auth === 'function') auth = am.auth;
  if (am && typeof am.requireRole === 'function') requireRole = am.requireRole;
} catch (err) {
  console.warn('middleware/auth not loaded; running permissive fallback. Error:', err.message);
}

// Helper: ensure req.user is teacher of the course or admin
async function ensureCourseTeacherOrAdmin(req, res, next) {
  try {
    if (!req.user || !req.user.id) return res.status(401).json({ msg: 'Unauthorized' });
    const courseId = Number(req.params.id || req.body.id);
    if (Number.isNaN(courseId)) return res.status(400).json({ msg: 'Invalid course id' });

    const course = await Course.findByPk(courseId);
    if (!course) return res.status(404).json({ msg: 'Course not found' });

    if (req.user.role === 'admin' || course.teacherId === req.user.id) {
      req.course = course;
      return next();
    }

    return res.status(403).json({ msg: 'Forbidden' });
  } catch (err) {
    console.error('ensureCourseTeacherOrAdmin error:', err);
    return res.status(500).json({ msg: 'Server error' });
  }
}

// ---------- Public endpoints ----------

// GET /api/courses
// simple list (search + pagination). No heavy joins.
router.get('/', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const limit = Math.min(Number(req.query.limit) || 20, 200);
    const offset = Number(req.query.offset) || 0;

    const where = {};
    if (q) {
      // use wildcard search
      where[Sequelize.Op.or] = [
        { title: { [Sequelize.Op.like]: `%${q}%` } },
        { description: { [Sequelize.Op.like]: `%${q}%` } }
      ];
    }

    const list = await Course.findAll({
      where,
      attributes: ['id', 'title', 'description', 'duration', 'teacherId', 'createdAt', 'updatedAt'],
      include: [{ model: User, as: 'teacher', attributes: ['id', 'name', 'email', 'role'] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    res.json(list);
  } catch (err) {
    console.error('GET /api/courses error:', err && err.stack ? err.stack : err);
    res.status(500).json({ msg: 'Server error', error: String(err && err.message ? err.message : err) });
  }
});

// GET /api/courses/:id
// Course detail (no nested includes — front end can query assignments separately)
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) return res.status(400).json({ msg: 'Invalid id' });

    const course = await Course.findByPk(id, {
      attributes: ['id', 'title', 'description', 'duration', 'teacherId', 'createdAt', 'updatedAt'],
      include: [{ model: User, as: 'teacher', attributes: ['id', 'name', 'email', 'role'] }]
    });

    if (!course) return res.status(404).json({ msg: 'Course not found' });
    res.json(course);
  } catch (err) {
    console.error('GET /api/courses/:id error:', err && err.stack ? err.stack : err);
    res.status(500).json({ msg: 'Server error', error: String(err && err.message ? err.message : err) });
  }
});

// ---------- Protected endpoints ----------

// POST /api/courses
// create course (teacher/admin)
router.post('/', auth, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    if (!req.user || !req.user.id) return res.status(401).json({ msg: 'Unauthorized' });
    const { title, description, duration } = req.body;
    if (!title) return res.status(400).json({ msg: 'Missing title' });

    const course = await Course.create({ title, description, duration, teacherId: req.user.id });
    const withTeacher = await Course.findByPk(course.id, {
      attributes: ['id', 'title', 'description', 'duration', 'teacherId', 'createdAt', 'updatedAt'],
      include: [{ model: User, as: 'teacher', attributes: ['id', 'name', 'email', 'role'] }]
    });
    res.status(201).json(withTeacher);
  } catch (err) {
    console.error('POST /api/courses error:', err && err.stack ? err.stack : err);
    res.status(500).json({ msg: 'Server error', error: String(err && err.message ? err.message : err) });
  }
});

// POST /api/courses/:id/enroll
// enroll current user into course (creates Enrollment row)
router.post('/:id/enroll', auth, async (req, res) => {
  try {
    if (!req.user || !req.user.id) return res.status(401).json({ msg: 'Unauthorized' });
    // Only students should enroll; teachers/admins do not enroll
    if (req.user.role !== 'student') {
      return res.status(403).json({ msg: 'Only students can enroll' });
    }

    const courseId = Number(req.params.id);
    if (Number.isNaN(courseId)) return res.status(400).json({ msg: 'Invalid course id' });

    const course = await Course.findByPk(courseId);
    if (!course) return res.status(404).json({ msg: 'Course not found' });

    // check if already enrolled
    const exists = await Enrollment.findOne({ where: { courseId, userId: req.user.id } });
    if (exists) return res.status(400).json({ msg: 'Already enrolled' });

    // Create enrollment; if model has 'role' attribute, include it
    const data = { courseId, userId: req.user.id };
    if (Enrollment && Enrollment.rawAttributes && Enrollment.rawAttributes.role) {
      data.role = req.body.role || 'student';
    }
    const en = await Enrollment.create(data);
    return res.status(201).json(en);
  } catch (err) {
    console.error('POST /api/courses/:id/enroll error:', err && err.stack ? err.stack : err);
    res.status(500).json({ msg: 'Server error', error: String(err && err.message ? err.message : err) });
  }
});

// GET /api/courses/me/enrollments
// return the enrollment records for current user (light; no nested include)
router.get('/me/enrollments', auth, async (req, res) => {
  try {
    if (!req.user || !req.user.id) return res.status(401).json({ msg: 'Unauthorized' });

    const list = await Enrollment.findAll({
      where: { userId: req.user.id },
      attributes: ['id', 'courseId', 'role', 'createdAt', 'updatedAt'],
      include: [{ model: Course, as: 'course', attributes: ['id', 'title', 'description'] }]
    });

    res.json(list);
  } catch (err) {
    console.error('GET /api/courses/me/enrollments error:', err && err.stack ? err.stack : err);
    res.status(500).json({ msg: 'Server error', error: String(err && err.message ? err.message : err) });
  }
});

/*
  NEW: GET /api/courses/:id/students
  Returns list of enrolled students for a course.
  Only accessible by the course teacher or admin.
  Response: array of { enrollmentId, userId, name, email, role, enrolledAt }
*/
router.get('/:id/students', auth, ensureCourseTeacherOrAdmin, async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    if (Number.isNaN(courseId)) return res.status(400).json({ msg: 'Invalid course id' });

    const enrollments = await Enrollment.findAll({
      where: { courseId },
      include: [{ model: User, as: 'student', attributes: ['id', 'name', 'email', 'role'] }],
      order: [['createdAt', 'ASC']]
    });

    const students = enrollments.map(e => ({
      enrollmentId: e.id,
      userId: e.userId,
      name: (e.student && e.student.name) || null,
      email: (e.student && e.student.email) || null,
      role: e.role || (e.student && e.student.role) || 'student',
      enrolledAt: e.createdAt
    }));

    res.json(students);
  } catch (err) {
    console.error(`GET /api/courses/${req.params.id}/students error:`, err && err.stack ? err.stack : err);
    res.status(500).json({ msg: 'Server error', error: String(err && err.message ? err.message : err) });
  }
});

module.exports = router;
