import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Allow the Next.js client to call the order API directly.
  app.enableCors({ origin: true });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.setGlobalPrefix('api');

  const port = process.env.ORDER_SERVICE_PORT ?? 3002;
  await app.listen(port);
  Logger.log(`📦 Order service running on http://localhost:${port}/api`, 'Bootstrap');
}
bootstrap();
