const { Client } = require('pg');

async function testUnencoded() {
  console.log('--- Testing UNENCODED // in URL ---');
  // This will likely fail parsing, but let's see if pg handles it
  const url = "postgresql://postgres.lqyiceocywnybygdmeui:Cindy//04042011@aws-1-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true";
  const client = new Client({
    connectionString: url,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('SUCCESS with unencoded //!');
    await client.end();
  } catch (err) {
    console.error('FAILED with unencoded //:', err.message);
  }
}

testUnencoded();
