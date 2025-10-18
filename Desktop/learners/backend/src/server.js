// src/server.js
require('dotenv').config();
const validateEnv = require('./utils/validateEnv');
const app = require('./app');
const { connectDB } = require('./config/db');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    // validate required env vars
    if (typeof validateEnv === 'function') validateEnv();

    // connect to DB (reads from process.env inside connectDB)
    await connectDB();
    // Initialize models without altering existing schema to avoid MySQL index bloat
    if (sequelize && typeof sequelize.sync === 'function') {
      await sequelize.sync();
    }

    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
})();
