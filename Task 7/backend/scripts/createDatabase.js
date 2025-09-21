
const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  password: 'postgres',
  port: 5432,
});

async function createDatabase() {
  try {
    await pool.query('CREATE DATABASE predictive_maintenance');
    console.log('Database created successfully');
  } catch (error) {
    if (error.code === '42P04') {
      console.log('Database already exists');
    } else {
      console.error('Error creating database:', error);
    }
  } finally {
    await pool.end();
  }
}

createDatabase();