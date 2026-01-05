import { PrismaClient } from './src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import 'dotenv/config';

async function main() {
  const url = process.env.DATABASE_URL || "postgresql://user:password@localhost:51215/timexa_db?schema=public";
  console.log(`Testing Adapter with URL: ${url}`);

  const parsed = new URL(url);
  const schema = parsed.searchParams.get('schema') || 'public';

  const poolConfig = {
    host: parsed.hostname,
    port: Number(parsed.port),
    user: parsed.username,
    password: parsed.password,
    database: parsed.pathname.slice(1),
  };

  console.log('Pool Config:', poolConfig);

  const pool = new Pool(poolConfig);
  const adapter = new PrismaPg(pool, { schema });
  
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.$connect();
    console.log('✅ Prisma Adapter connected successfully!');
    const count = await prisma.user.count();
    console.log(`User count: ${count}`);
  } catch (err) {
    console.error('❌ Prisma Adapter connection failed:', err);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main();
