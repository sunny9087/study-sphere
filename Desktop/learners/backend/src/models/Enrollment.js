// src/models/Enrollment.js
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db"); // if your config already exports sequelize

const Enrollment = sequelize.define(
  "Enrollment",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    courseId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { tableName: "enrollments", timestamps: false } // timestamps handled manually here
);

module.exports = Enrollment;
