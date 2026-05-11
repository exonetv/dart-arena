const { Client } = require('pg');
require('dotenv').config();

async function test(name, url) {
  console.log(`--- Testing ${name} ---`);
  console.log(`URL: ${url.replace(/:[^:]+@/, ':****@')}`); // Hide password but show the rest
  const client = new Client({
    connectionString: url,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log(`[${name}] SUCCESS: Connected!`);
    const res = await client.query('SELECT current_user, current_database()');
    console.log(`[${name}] INFO: User=${res.rows[0].current_user}, DB=${res.rows[0].current_database}`);
    await client.end();
  } catch (err) {
    console.error(`[${name}] FAILED: ${err.message}`);
  }
}

async function main() {
  await test('DATABASE_URL', process.env.DATABASE_URL);
  await test('DIRECT_URL', process.env.DIRECT_URL);
}

main();
