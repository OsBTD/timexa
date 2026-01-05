import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  // 1. FORCE THE DATABASE URL
  // This ensures that ANY instance of Prisma/Pool uses the correct port 51215
  process.env.DATABASE_URL = "postgresql://user:password@127.0.0.1:51215/timexa_db?schema=public";

  const app = await NestFactory.create(AppModule);
  app.enableCors();
  await app.listen(3000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();