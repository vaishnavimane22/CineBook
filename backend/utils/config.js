// backend-API/utils/config.js
//require('dotenv').config();

module.exports = {
  PORT:         process.env.PORT         || 5000,
  DB_HOST:      process.env.DB_HOST      || 'localhost',
  DB_PORT:      process.env.DB_PORT      || 3306,
  DB_USER:      process.env.DB_USER      || 'root',
  DB_PASSWORD:  process.env.DB_PASSWORD  || '',
  DB_NAME:      process.env.DB_NAME      || 'cinebook',
  JWT_SECRET:   process.env.JWT_SECRET   || 'cinebook_jwt_secret_change_in_prod',
  CORS_ORIGIN:  process.env.CORS_ORIGIN  || 'http://localhost:5173',
  CONVENIENCE_FEE_PERCENT: 0.118,  // 11.8% convenience fee
};
