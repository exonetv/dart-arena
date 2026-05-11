const { Client } = require('pg');

async function testDirect() {
  console.log('--- Testing DIRECT host with user postgres ---');
  const client = new Client({
    user: 'postgres',
    host: 'db.lqyiceocywnybygdmeui.supabase.co',
    database: 'postgres',
    password: 'Cindy//04042011',
    port: 5432,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('SUCCESS: Connected to DIRECT host!');
    await client.end();
  } catch (err) {
    console.error('FAILED DIRECT host:', err.message);
  }
}

testDirect();
