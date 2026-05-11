const { Client } = require('pg');

async function testParis() {
  console.log('--- Testing Paris Region (eu-west-3) ---');
  const client = new Client({
    user: 'postgres.lqyiceocywnybygdmeui',
    host: 'aws-0-eu-west-3.pooler.supabase.com',
    database: 'postgres',
    password: 'Cindy//04042011',
    port: 6543,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('SUCCESS with eu-west-3!');
    await client.end();
  } catch (err) {
    console.error('FAILED with eu-west-3:', err.message);
  }
}

testParis();
