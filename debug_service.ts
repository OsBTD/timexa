import { PrismaService } from './src/prisma.service';

async function main() {
  console.log('🚀 Starting PrismaService debug...');
  const service = new PrismaService();
  
  try {
    await service.onModuleInit();
    console.log('✅ Service initialization completed');
  } catch (err) {
    console.error('❌ Service initialization failed:', err);
  }
  
  // Keep alive briefly to ensure logs are flushed
  await new Promise(resolve => setTimeout(resolve, 1000));
  process.exit(0);
}

main();
