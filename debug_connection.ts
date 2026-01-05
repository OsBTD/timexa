import { Pool } from 'pg';

async function main() {
  // Hardcoded based on docker inspect and logs
  const url = "postgresql://user:password@localhost:51215/timexa_db?schema=public";
  console.log(`Testing connection to: ${url}`);

  const parsed = new URL(url);
  
  const poolConfig = {
    host: parsed.hostname,
    port: Number(parsed.port),
    user: parsed.username,
    password: parsed.password,
    database: parsed.pathname.slice(1),
  };
  
  console.log('Pool Config:', poolConfig);
  
  const pool = new Pool(poolConfig);
  
  try {
    const client = await pool.connect();
    console.log('✅ PG Pool connected successfully!');
    const res = await client.query('SELECT NOW()');
    console.log('Query result:', res.rows[0]);
    client.release();
  } catch (err) {
    console.error('❌ PG Pool connection failed:', err);
  }
  
  await pool.end();
}

main();
