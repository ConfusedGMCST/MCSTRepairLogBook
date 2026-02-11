const { Pool } = require('pg');
require('dotenv').config();

const hpool = new Pool({
  user: 'hash_super',
  host: '10.7.0.205',
  database: 'tech_auth_db',
  password: process.env.PASSKEY_SUPERUSER,
  port: 5009,
});

module.exports = hpool;
