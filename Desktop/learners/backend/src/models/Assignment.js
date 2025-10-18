// src/models/Assignment.js
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const Assignment = sequelize.define("Assignment", {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  dueDate: { type: DataTypes.DATE },
  courseId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
}, {
  tableName: "assignments",
  timestamps: true
});

module.exports = Assignment;
