// src/routes/submissions.js
const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const { Submission, Assignment, User } = require('../models');

// --------- multer setup ----------
const multer = require('multer');
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');

// ensure uploads dir exists
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// keep original filename but prefix with timestamp to avoid collisions
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ts = Date.now();
    // sanitize name a little:
    const safe = file.originalname.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_\.\-]/g, '');
    cb(null, `${ts}_${safe}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } }); // 20MB max

// ---------- Public ping (debug) ----------
router.get('/ping', (req, res) => res.json({ ok: true, route: 'submissions' }));

// ---------- List submissions ----------
// student sees own, teacher/admin sees all
router.get('/', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ msg: 'Unauthorized' });

    if (req.user.role === 'teacher' || req.user.role === 'admin') {
      const subs = await Submission.findAll({
        include: [
          { model: Assignment, as: 'assignment' },
          { model: User, as: 'student', attributes: ['id', 'name', 'email'] },
        ],
        order: [['createdAt', 'DESC']],
      });
      return res.json(subs);
    }

    // student
    const subs = await Submission.findAll({
      where: { studentId: req.user.id },
      include: [{ model: Assignment, as: 'assignment' }],
      order: [['createdAt', 'DESC']],
    });
    res.json(subs);
  } catch (err) {
    console.error('GET /api/submissions error:', err && err.stack ? err.stack : err);
    res.status(500).json({ msg: 'Server error', error: String(err.message || err) });
  }
});

// ---------- Create submission (student) ----------
// Accepts multipart/form-data (file + assignmentId + text) OR JSON { assignmentId, text, fileUrl }
router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ msg: 'Unauthorized' });

    // values may come from form-data or JSON body
    const fromBody = req.body || {};
    const assignmentId = fromBody.assignmentId ? Number(fromBody.assignmentId) : undefined;
    const text = fromBody.text || null;
    // fileUrl can be provided directly (string) for remote-hosted files, or we build from uploaded file
    let fileUrl = fromBody.fileUrl || null;

    if (req.file) {
      // serve via /uploads/<filename> (ensure express.static('/uploads') in app.js)
      fileUrl = `/uploads/${req.file.filename}`;
    }

    if (!assignmentId) {
      return res.status(400).json({ msg: 'assignmentId required' });
    }

    // optional: verify assignment exists
    const assignment = await Assignment.findByPk(assignmentId);
    if (!assignment) return res.status(404).json({ msg: 'Assignment not found' });

    const sub = await Submission.create({
      assignmentId,
      studentId: req.user.id,
      text: text || null,
      fileUrl: fileUrl || null,
    });

    res.status(201).json(sub);
  } catch (err) {
    console.error('POST /api/submissions error:', err && err.stack ? err.stack : err);
    res.status(500).json({ msg: 'Server error', error: String(err.message || err) });
  }
});

// ---------- Get grading analytics for teacher ----------
router.get('/analytics', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ msg: 'Unauthorized' });
    if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Forbidden' });
    }

    const { assignmentId, courseId } = req.query;
    
    let whereClause = {};
    if (assignmentId) whereClause.assignmentId = assignmentId;
    
    // If courseId is provided, filter by assignments in that course
    if (courseId) {
      const assignments = await Assignment.findAll({ 
        where: { courseId },
        attributes: ['id']
      });
      whereClause.assignmentId = assignments.map(a => a.id);
    }

    const submissions = await Submission.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'student', attributes: ['id', 'name', 'email'] },
        { model: Assignment, as: 'assignment', attributes: ['id', 'title', 'courseId'] }
      ]
    });

    // Calculate analytics
    const totalSubmissions = submissions.length;
    const gradedSubmissions = submissions.filter(s => s.gradeValue !== null).length;
    const ungradedSubmissions = totalSubmissions - gradedSubmissions;
    
    const gradedSubs = submissions.filter(s => s.gradeValue !== null);
    const averageGrade = gradedSubs.length > 0 
      ? gradedSubs.reduce((sum, s) => sum + s.gradeValue, 0) / gradedSubs.length 
      : 0;

    // Grade distribution
    const gradeDistribution = {
      'A (90-100)': gradedSubs.filter(s => s.gradeValue >= 90).length,
      'B (80-89)': gradedSubs.filter(s => s.gradeValue >= 80 && s.gradeValue < 90).length,
      'C (70-79)': gradedSubs.filter(s => s.gradeValue >= 70 && s.gradeValue < 80).length,
      'D (60-69)': gradedSubs.filter(s => s.gradeValue >= 60 && s.gradeValue < 70).length,
      'F (0-59)': gradedSubs.filter(s => s.gradeValue < 60).length
    };

    // Recent grading activity
    const recentGrades = gradedSubs
      .filter(s => s.gradedAt)
      .sort((a, b) => new Date(b.gradedAt) - new Date(a.gradedAt))
      .slice(0, 10)
      .map(s => ({
        id: s.id,
        studentName: s.student.name,
        assignmentTitle: s.assignment.title,
        grade: s.gradeValue,
        maxPoints: s.assignment?.maxPoints ?? null,
        gradedAt: s.gradedAt
      }));

    res.json({
      totalSubmissions,
      gradedSubmissions,
      ungradedSubmissions,
      averageGrade: Math.round(averageGrade * 100) / 100,
      gradeDistribution,
      recentGrades,
      completionRate: totalSubmissions > 0 ? Math.round((gradedSubmissions / totalSubmissions) * 100) : 0
    });
  } catch (err) {
    console.error('GET /api/submissions/analytics error:', err);
    res.status(500).json({ msg: 'Server error', error: String(err.message || err) });
  }
});

// ---------- Get submissions for grading (teacher view) ----------
router.get('/for-grading', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ msg: 'Unauthorized' });
    if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Forbidden' });
    }

    const { assignmentId, status = 'all' } = req.query;
    
    let whereClause = {};
    if (assignmentId) whereClause.assignmentId = assignmentId;
    
    if (status === 'ungraded') {
      whereClause.gradeValue = null;
    } else if (status === 'graded') {
      whereClause.gradeValue = { [require('sequelize').Op.ne]: null };
    }

    const submissions = await Submission.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'student', attributes: ['id', 'name', 'email'] },
        { model: Assignment, as: 'assignment', attributes: ['id', 'title', 'dueDate', 'courseId'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(submissions);
  } catch (err) {
    console.error('GET /api/submissions/for-grading error:', err);
    res.status(500).json({ msg: 'Server error', error: String(err.message || err) });
  }
});

// ---------- Get single submission ----------
router.get('/:id', async (req, res) => {
  try {
    const sub = await Submission.findByPk(req.params.id, {
      include: [
        { model: Assignment, as: 'assignment' },
        { model: User, as: 'student', attributes: ['id', 'name', 'email'] },
      ],
    });
    if (!sub) return res.status(404).json({ msg: 'Submission not found' });

    if (req.user && req.user.role === 'student' && parseInt(sub.studentId, 10) !== parseInt(req.user.id, 10)) {
      return res.status(403).json({ msg: 'Forbidden' });
    }
    res.json(sub);
  } catch (err) {
    console.error('GET /api/submissions/:id error:', err && err.stack ? err.stack : err);
    res.status(500).json({ msg: 'Server error', error: String(err.message || err) });
  }
});

// ---------- Grade a submission (teacher/admin) ----------
router.post('/:id/grade', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ msg: 'Unauthorized' });
    if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Forbidden' });
    }

  const { gradeValue, gradeFeedback, maxPoints } = req.body;
  const sub = await Submission.findByPk(req.params.id, {
      include: [{ model: Assignment, as: 'assignment' }]
    });
    if (!sub) return res.status(404).json({ msg: 'Submission not found' });

    // Validate grade value
  const maxGrade = maxPoints || sub.assignment?.maxPoints || 100;
    if (gradeValue < 0 || gradeValue > maxGrade) {
      return res.status(400).json({ msg: `Grade must be between 0 and ${maxGrade}` });
    }

    sub.gradeValue = gradeValue;
    sub.gradeFeedback = gradeFeedback || null;
    sub.gradedAt = new Date();
    await sub.save();

    // Return submission with student and assignment details
  const gradedSubmission = await Submission.findByPk(sub.id, {
      include: [
        { model: User, as: 'student', attributes: ['id', 'name', 'email'] },
        { model: Assignment, as: 'assignment', attributes: ['id', 'title'] }
      ]
    });

    res.json(gradedSubmission);
  } catch (err) {
    console.error('POST /api/submissions/:id/grade error:', err && err.stack ? err.stack : err);
    res.status(500).json({ msg: 'Server error', error: String(err.message || err) });
  }
});

module.exports = router;
 