function validateEnv() {
  const required = [
    "JWT_SECRET"
  ];
  
  // Check for either MYSQL_* or DB_* variables
  const hasMysqlVars = process.env.MYSQL_HOST || process.env.MYSQL_USER || process.env.MYSQL_PASSWORD || process.env.MYSQL_DATABASE;
  const hasDbVars = process.env.DB_HOST || process.env.DB_USER || process.env.DB_PASS || process.env.DB_NAME;
  
  if (!hasMysqlVars && !hasDbVars) {
    console.warn("⚠️  No database environment variables found. Using defaults.");
  }

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error("❌ Missing required environment variables:", missing.join(", "));
    process.exit(1);
  } else {
    console.log("✅ Environment variables loaded successfully");
  }
}

module.exports = validateEnv;
