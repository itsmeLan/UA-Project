require('dotenv').config();

const requiredEnv = ['MONGODB_URI', 'PORT', 'JWT_SECRET'];

requiredEnv.forEach((key) => {
  if (!process.env[key]) {
    console.warn(`[env] Missing ${key} in environment variables`);
  }
});

module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ua_inventory',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
};


