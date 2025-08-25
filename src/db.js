const { Pool } = require('pg');
const dotenv = require('dotenv');
dotenv.config();

const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.PGHOST || 'localhost',
        port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
        database: process.env.PGDATABASE || 'tareas_db',
        user: process.env.PGUSER || 'tareas_user',
        password: process.env.PGPASSWORD || 'secret'
      }
);

const query = (text, params) => pool.query(text, params);

module.exports = { pool, query };
