const { Client } = require('pg');

async function testDirect() {
  console.log('--- Testing Direct Connection (no project ID in user) ---');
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
    console.log('SUCCESS with Direct Connection!');
    await client.end();
  } catch (err) {
    console.error('FAILED with Direct Connection:', err.message);
  }
}

testDirect();
