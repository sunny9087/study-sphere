// src/config/db-sqlite.js - SQLite fallback configuration
const { Sequelize } = require("sequelize");
const path = require("path");

// Use SQLite as fallback if MySQL is not available
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', '..', 'database.sqlite'),
  logging: false,
  define: {
    timestamps: true,
    underscored: false,
  }
});

async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log("✅ SQLite connected");
    return sequelize;
  } catch (err) {
    console.error("❌ SQLite connection failed:", err.message || err);
    throw err;
  }
}

module.exports = { sequelize, connectDB };
