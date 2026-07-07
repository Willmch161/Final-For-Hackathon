const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function seedAdmin() {
  const client = new Client({
    connectionString: 'postgresql://postgres:postgres@localhost:5432/idaas_db'
  });
  
  try {
    await client.connect();
    const hash = bcrypt.hashSync('admin', 10);
    await client.query('INSERT INTO admins (username, password_hash) VALUES ($1, $2) ON CONFLICT (username) DO NOTHING', ['admin', hash]);
    console.log('Admin inserted successfully');
  } catch(e) {
    console.error('Error:', e.message);
  } finally {
    await client.end();
  }
}

seedAdmin();
