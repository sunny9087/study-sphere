// src/server-fallback.js - Server with MySQL/SQLite fallback
require('dotenv').config();
const validateEnv = require('./utils/validateEnv');
const app = require('./app');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    // validate required env vars
    if (typeof validateEnv === 'function') validateEnv();

    let sequelize;
    let connectDB;

    // Try MySQL first
    try {
      console.log("🔄 Attempting MySQL connection...");
      const mysqlDB = require('./config/db');
      connectDB = mysqlDB.connectDB;
      await connectDB();
      sequelize = mysqlDB.sequelize;
      console.log("✅ Using MySQL database");
    } catch (mysqlError) {
      console.warn("⚠️  MySQL connection failed, falling back to SQLite:", mysqlError.message);
      
      // Fall back to SQLite
      const sqliteDB = require('./config/db-sqlite');
      connectDB = sqliteDB.connectDB;
      await connectDB();
      sequelize = sqliteDB.sequelize;
      console.log("✅ Using SQLite database");
    }

    // Ensure DB schema is up-to-date
    if (sequelize && typeof sequelize.sync === 'function') {
      await sequelize.sync();
      console.log("✅ Database schema synchronized");
    }

    app.listen(PORT, () => {
      console.log(`🚀 Server listening on port ${PORT}`);
      console.log(`📱 Frontend should be available at http://localhost:3000`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
})();
