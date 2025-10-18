# setup_mysql.ps1
# Run from backend root: creates DB user, installs packages, writes env & core files, and starts server.

# 1) Detect mysql CLI
if (Get-Command mysql -ErrorAction SilentlyContinue) {
  $mysqlExe = "mysql"
} else {
  Write-Host "mysql CLI not found in PATH. If mysql.exe is not in PATH, set environment variable MYSQL_EXE_PATH to its full path and re-run this script."
  $mysqlExe = $env:MYSQL_EXE_PATH
}

# 2) Create DB and user (will prompt for root password)
if ($mysqlExe) {
  Write-Host "Creating database and user (you will be prompted for MySQL root password)..."
  & $mysqlExe -u root -p -e "CREATE DATABASE IF NOT EXISTS lms_hackathon;"
  & $mysqlExe -u root -p -e "CREATE USER IF NOT EXISTS 'lms_user'@'localhost' IDENTIFIED BY 'lms_pass123';"
  & $mysqlExe -u root -p -e "GRANT ALL PRIVILEGES ON lms_hackathon.* TO 'lms_user'@'localhost';"
  & $mysqlExe -u root -p -e "FLUSH PRIVILEGES;"
  Write-Host "✅ Database and user created (or already existed)."
} else {
  Write-Host "Skipped DB creation because mysql CLI not found. Run these manually with your mysql.exe."
}

# 3) Install sequelize and mysql2
Write-Host "Installing sequelize and mysql2..."
npm install sequelize mysql2 --no-audit --no-fund

# 4) Write .env
Set-Content -Path ".\.env" -Value @'
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=lms_user
DB_PASS=lms_pass123
DB_NAME=lms_hackathon
JWT_SECRET=supersecret
NODE_ENV=development
'@ -Encoding utf8
Write-Host "✅ .env file created"

# 5) Ensure src folders exist
if (-not (Test-Path ".\src\config")) { New-Item -ItemType Directory -Path ".\src\config" | Out-Null }
if (-not (Test-Path ".\src\models")) { New-Item -ItemType Directory -Path ".\src\models" | Out-Null }
if (-not (Test-Path ".\src\routes")) { New-Item -ItemType Directory -Path ".\src\routes" | Out-Null }

# 6) Write src/config/db.js
[System.IO.File]::WriteAllText(".\src\config\db.js", @'
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
  process.env.DB_NAME || "lms_hackathon",
  process.env.DB_USER || "root",
  process.env.DB_PASS || "pass123",
  {
    host: process.env.DB_HOST || "127.0.0.1",
    port: process.env.DB_PORT || 3306,
    dialect: "mysql",
    logging: false,
    pool: { max: 5, min: 0, acquire: 30000, idle: 10000 }
  }
);

async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log("✅ MySQL connected");
    await sequelize.sync({ alter: true });
    return sequelize;
  } catch (err) {
    console.error("❌ MySQL connection failed:", err.message || err);
    throw err;
  }
}

module.exports = { sequelize, connectDB };
'@, [System.Text.Encoding]::UTF8)
Write-Host "✅ Wrote src/config/db.js"

# 7) Write src/models/User.js
[System.IO.File]::WriteAllText(".\src\models\User.js", @'
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const User = sequelize.define("User", {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM("student","teacher","admin"), allowNull: false, defaultValue: "student" },
  createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, { tableName: "users" });

module.exports = User;
'@, [System.Text.Encoding]::UTF8)
Write-Host "✅ Wrote src/models/User.js"

# 8) Write src/routes/auth.js
[System.IO.File]::WriteAllText(".\src\routes\auth.js", @'
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ msg: "Missing fields" });
  try {
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ msg: "User already exists" });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, passwordHash, role });
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ msg: "Missing fields" });
  try {
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
'@, [System.Text.Encoding]::UTF8)
Write-Host "✅ Wrote src/routes/auth.js"

# 9) Start server
Write-Host "`n🚀 Starting server (press Ctrl+C to stop)..."
npx nodemon src/server.js
