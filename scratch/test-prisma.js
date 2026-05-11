const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

async function main() {
  console.log('Testing DATABASE_URL:', process.env.DATABASE_URL);
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

  try {
    await prisma.$connect();
    console.log('Connected successfully!');
    const users = await prisma.user.count();
    console.log('User count:', users);
  } catch (e) {
    console.error('Error connecting to database:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
