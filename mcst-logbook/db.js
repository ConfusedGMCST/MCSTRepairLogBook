const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: 'default_access',
  host: '10.7.0.205',
  database: 'repair_db',
  password: process.env.PASSKEY_DF,
  port: 5009,
});

module.exports = pool;
