const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const Assignment = require("./Assignment");
const User = require("./User");

const Submission = sequelize.define("Submission", {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  fileUrl: DataTypes.STRING,
  text: DataTypes.TEXT,
  gradeValue: { type: DataTypes.INTEGER, allowNull: true },
  gradeFeedback: DataTypes.TEXT,
  gradedAt: DataTypes.DATE,
  createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: "submissions" });

Submission.belongsTo(Assignment, { foreignKey: "assignmentId" });
Assignment.hasMany(Submission, { foreignKey: "assignmentId" });

Submission.belongsTo(User, { as: "student", foreignKey: "studentId" });
User.hasMany(Submission, { foreignKey: "studentId" });

module.exports = Submission;