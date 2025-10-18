// src/models/User.js
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const User = sequelize.define("User", {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, allowNull: false, defaultValue: "student" }, // student|teacher|admin
  isVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  verifyToken: { type: DataTypes.STRING(255), allowNull: true },
}, { tableName: "users", timestamps: true });

module.exports = User;
