'use strict';

const path = require('path');
const Sequelize = require('sequelize');

// Try to reuse existing sequelize from ../config/db if it exports one
let sequelize = null;
try {
  const dbModule = require(path.join(__dirname, '..', 'config', 'db'));
  // If config/db exports an object with `sequelize`
  if (dbModule && dbModule.sequelize) {
    sequelize = dbModule.sequelize;
  }
  // If config/db exports a function connectDB that returns sequelize when called with no args
  else if (typeof dbModule === 'function') {
    // avoid calling connectDB here because server already calls it; only use if it returns an instance synchronously (rare)
    // fallback to creating a new instance below
    sequelize = null;
  }
} catch (e) {
  // ignore; we'll create our own below
}

// Fallback: build Sequelize from env if not found
if (!sequelize) {
  // Default to SQLite for reliability
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '..', '..', 'database.sqlite'),
    logging: false,
    define: {
      timestamps: true,
      underscored: false,
    }
  });
}

const DataTypes = Sequelize.DataTypes;

/**
 * Models
 *
 * Note: keep these definitions in sync with your actual DB schema.
 * You already added bio/avatarUrl/phone columns to users table — include them here.
 */

// User model with profile fields and email verification
const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('student','teacher','admin'), defaultValue: 'student' },
  collegeId: { type: DataTypes.STRING, allowNull: true },

  // profile fields (new)
  bio: { type: DataTypes.TEXT, allowNull: true },
  avatarUrl: { type: DataTypes.STRING(1024), allowNull: true },
  phone: { type: DataTypes.STRING(50), allowNull: true },

  // email verification
  isVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  verifyToken: { type: DataTypes.STRING(255), allowNull: true },

}, { tableName: 'users', timestamps: true });

// Course model
const Course = sequelize.define('Course', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  duration: { type: DataTypes.STRING },
}, { tableName: 'courses', timestamps: true });

// Assignment model
const Assignment = sequelize.define('Assignment', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  dueDate: { type: DataTypes.DATE },
  courseId: { type: DataTypes.INTEGER.UNSIGNED },
  // track the teacher who created/owns this assignment
  teacherId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
}, { tableName: 'assignments', timestamps: true });

// Enrollment model (join table)
const Enrollment = sequelize.define('Enrollment', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  // store role within enrollment if needed (e.g. 'student' or 'auditor')
  role: { type: DataTypes.STRING, defaultValue: 'student' },
  // foreign keys exist in DB but can be omitted from model attrs (Sequelize manages them via associations)
  userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  courseId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
}, { tableName: 'enrollments', timestamps: true });

// Submission model
const Submission = sequelize.define('Submission', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  assignmentId: { type: DataTypes.INTEGER.UNSIGNED },
  studentId: { type: DataTypes.INTEGER.UNSIGNED },
  text: { type: DataTypes.TEXT },
  fileUrl: { type: DataTypes.STRING },
  gradeValue: { type: DataTypes.FLOAT, allowNull: true },
  gradeFeedback: { type: DataTypes.TEXT, allowNull: true },
  gradedAt: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'submissions', timestamps: true });


/**
 * Associations (use 'as' aliases explicitly)
 * Keep association aliases consistent with how your routes include them.
 */

User.hasMany(Course, { as: 'courses', foreignKey: 'teacherId' });
Course.belongsTo(User, { as: 'teacher', foreignKey: 'teacherId' });

Course.hasMany(Assignment, { as: 'assignments', foreignKey: 'courseId' });
Assignment.belongsTo(Course, { as: 'course', foreignKey: 'courseId' });

// An assignment belongs to a teacher (creator/owner)
Assignment.belongsTo(User, { as: 'teacher', foreignKey: 'teacherId' });

User.hasMany(Enrollment, { as: 'enrollments', foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE', hooks: true });
Enrollment.belongsTo(User, { as: 'student', foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });

Course.hasMany(Enrollment, { as: 'enrollments', foreignKey: { name: 'courseId', allowNull: false }, onDelete: 'CASCADE', hooks: true });
Enrollment.belongsTo(Course, { as: 'course', foreignKey: { name: 'courseId', allowNull: false }, onDelete: 'CASCADE' });

Assignment.hasMany(Submission, { as: 'submissions', foreignKey: 'assignmentId' });
Submission.belongsTo(Assignment, { as: 'assignment', foreignKey: 'assignmentId' });

User.hasMany(Submission, { as: 'submissions', foreignKey: 'studentId' });
Submission.belongsTo(User, { as: 'student', foreignKey: 'studentId' });


// Export models and sequelize instance
module.exports = {
  sequelize,
  Sequelize,
  User,
  Course,
  Assignment,
  Enrollment,
  Submission,
  
};
