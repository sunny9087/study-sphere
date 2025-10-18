// test-db.js - Test database connection
require('dotenv').config();

async function testDatabase() {
  try {
    console.log('🔄 Testing database connection...');
    
    // Try MySQL first
    try {
      const mysqlDB = require('./src/config/db');
      await mysqlDB.connectDB();
      console.log('✅ MySQL connection successful');
      
      // Test a simple query
      const { User } = require('./src/models');
      const userCount = await User.count();
      console.log(`✅ MySQL query successful - User count: ${userCount}`);
      return;
    } catch (mysqlError) {
      console.warn('⚠️  MySQL failed, trying SQLite:', mysqlError.message);
    }
    
    // Try SQLite fallback
    const sqliteDB = require('./src/config/db-sqlite');
    await sqliteDB.connectDB();
    console.log('✅ SQLite connection successful');
    
    // Test a simple query
    const { User } = require('./src/models');
    const userCount = await User.count();
    console.log(`✅ SQLite query successful - User count: ${userCount}`);
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
  }
}

testDatabase();
