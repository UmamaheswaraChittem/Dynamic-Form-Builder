import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Allow the gateway/order-service and the Next.js client to call us.
  app.enableCors({ origin: true });

  // Global validation: strip unknown props, reject extras, auto-transform payloads.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.setGlobalPrefix('api');

  const port = process.env.PRODUCT_SERVICE_PORT ?? 3001;
  await app.listen(port);
  Logger.log(`🛍️  Product service running on http://localhost:${port}/api`, 'Bootstrap');
}
bootstrap();
