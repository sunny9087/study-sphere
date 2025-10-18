// src/config/db.js
const { Sequelize } = require("sequelize");

const DB_HOST = process.env.MYSQL_HOST || process.env.DB_HOST || "127.0.0.1";
const DB_PORT = process.env.MYSQL_PORT || process.env.DB_PORT || 3306;
const DB_NAME = process.env.MYSQL_DATABASE || process.env.DB_NAME || "lms_hackathon";
const DB_USER = process.env.MYSQL_USER || process.env.DB_USER || "root";
const DB_PASS = process.env.MYSQL_PASSWORD || process.env.DB_PASS || "";

// Build a connection URI if you prefer using MYSQL_URI env
const connectionUri = process.env.MYSQL_URI || `mysql://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;

const sequelize = new Sequelize(connectionUri, {
  logging: false,
  dialect: "mysql",
  dialectOptions: {
    // add options if needed
  },
});

async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log("✅ MySQL connected");
    return sequelize;
  } catch (err) {
    console.error("❌ MySQL connection failed:", err.message || err);
    throw err;
  }
}

module.exports = { sequelize, connectDB };
