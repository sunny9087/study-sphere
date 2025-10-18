// src/models/Course.js
module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Course', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    duration: { type: DataTypes.STRING },
  }, { tableName: 'courses', timestamps: true });
};
