// src/routes/auth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models"); // assumes sequelize models exported in models/index.js
const crypto = require('crypto');
const { sendMail } = require('../utils/mailer');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ts = Date.now();
    const safe = file.originalname.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_\.\-]/g, '');
    cb(null, `${ts}_${safe}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

const router = express.Router();

function generateToken(user) {
  // include basic profile details so frontend can show name/email without extra call
  return jwt.sign({ id: user.id, role: user.role, name: user.name, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, collegeId } = req.body;
    if (!name || !email || !password) return res.status(400).json({ msg: "Missing fields" });
    // If a collegeId is expected for student accounts, enforce it
    if ((role || 'student') === 'student' && !collegeId) {
      return res.status(400).json({ msg: "collegeId is required for student registration" });
    }

    let existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ msg: "User exists" });

    const hash = await bcrypt.hash(password, 10);
    const verifyToken = crypto.randomBytes(32).toString('hex');
    const user = await User.create({ name, email, passwordHash: hash, role: role || "student", collegeId: collegeId || null, isVerified: false, verifyToken });

    // Send verification email
    const baseUrl = process.env.APP_BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    const verifyUrl = `${baseUrl}/api/auth/verify/${verifyToken}`;
    try {
      const { previewUrl } = await sendMail({
        to: email,
        subject: 'Verify your email',
        html: `<p>Hi ${name},</p>
               <p>Welcome to Learners! Please verify your email by clicking the link below:</p>
               <p><a href="${verifyUrl}" target="_blank">Verify Email</a></p>
               <p>If you did not create this account, please ignore this email.</p>`
      });
      // For demo: expose preview URL if using Ethereal
      res.json({ msg: 'Registration successful. Please verify your email.', emailPreviewUrl: previewUrl || null });
    } catch (e) {
      console.error('Failed to send verification email', e);
      res.json({ msg: 'Registration successful. Verification email could not be sent.' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password, collegeId } = req.body;
    if (!email || !password) return res.status(400).json({ msg: "Missing fields" });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ msg: "Invalid credentials" });

    // If a collegeId is provided on login, enforce that it matches student's college
    if (user.role === 'student' && collegeId && user.collegeId && String(user.collegeId) !== String(collegeId)) {
      return res.status(403).json({ msg: "Please log in through your college" });
    }

    if (!user.isVerified) {
      return res.status(401).json({ msg: 'Verify your email first' });
    }
    const token = generateToken(user);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Demo email preview route
router.get('/verify-demo', (req, res) => {
  const verifyUrl = req.query.url;
  if (!verifyUrl) return res.status(400).send('No verification URL provided');
  
  // Show a demo email preview with the verification link
  res.send(`
    <html>
      <head>
        <title>Email Preview - Verification</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
          .email { border: 1px solid #ddd; padding: 20px; border-radius: 8px; }
          .header { background: #f5f5f5; padding: 10px; margin: -20px -20px 20px -20px; border-radius: 8px 8px 0 0; }
          .verify-btn { background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }
          .verify-btn:hover { background: #0056b3; }
        </style>
      </head>
      <body>
        <h2>📧 Email Preview</h2>
        <div class="email">
          <div class="header">
            <strong>From:</strong> Learners &lt;no-reply@learners.local&gt;<br>
            <strong>To:</strong> Your Email<br>
            <strong>Subject:</strong> Verify your email
          </div>
          <p>Hi there,</p>
          <p>Welcome to Learners! Please verify your email by clicking the link below:</p>
          <p><a href="${verifyUrl}" class="verify-btn">Verify Email</a></p>
          <p>If you did not create this account, please ignore this email.</p>
          <hr>
          <p><small>This is a demo email preview. In production, this would be sent via real email.</small></p>
        </div>
      </body>
    </html>
  `);
});

// Verify email
router.get('/verify/:token', async (req, res) => {
  try {
    const { token } = req.params;
    if (!token) return res.status(400).send('Invalid verification link');
    const user = await User.findOne({ where: { verifyToken: token } });
    if (!user) return res.status(400).send('Invalid or expired token');
    user.isVerified = true;
    user.verifyToken = null;
    await user.save();
    // Simple success page
    res.send('<html><body style="font-family:sans-serif;line-height:1.4;padding:24px"><h2>Email verified</h2><p>Your email has been verified. You can close this tab and return to the app.</p></body></html>');
  } catch (e) {
    console.error(e);
    res.status(500).send('Verification failed');
  }
});

module.exports = router;
// get current user details from token
router.get("/me", async (req, res) => {
  try {
    const header = req.headers.authorization || req.headers.Authorization || "";
    const token = header && header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ msg: "Unauthorized" });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(payload.id, { attributes: ["id", "name", "email", "role"] });
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json(user);
  } catch (e) {
    res.status(401).json({ msg: "Unauthorized" });
  }
});

// Upload profile avatar (requires bearer token)
router.post('/avatar', upload.single('avatar'), async (req, res) => {
  try {
    const header = req.headers.authorization || req.headers.Authorization || '';
    const token = header && header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ msg: 'Unauthorized' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(payload.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });
    if (!req.file) return res.status(400).json({ msg: 'No file uploaded' });
    const fileUrl = `/uploads/${req.file.filename}`;
    user.avatarUrl = fileUrl;
    await user.save();
    res.json({ avatarUrl: fileUrl });
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: 'Upload failed' });
  }
});
