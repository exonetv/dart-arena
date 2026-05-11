const { Client } = require('pg');

async function testVariation() {
  console.log('--- Testing with SINGLE / ---');
  const client = new Client({
    user: 'postgres.lqyiceocywnybygdmeui',
    host: 'aws-1-eu-central-1.pooler.supabase.com',
    database: 'postgres',
    password: 'Cindy/04042011',
    port: 6543,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('SUCCESS with Cindy/04042011!');
    await client.end();
  } catch (err) {
    console.error('FAILED with Cindy/04042011:', err.message);
  }
}

testVariation();
