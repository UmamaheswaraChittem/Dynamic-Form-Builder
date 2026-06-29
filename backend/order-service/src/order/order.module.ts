import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { ProductClient } from './product.client';

@Module({
  imports: [
    // HttpModule provides the axios-based HttpService used by ProductClient
    // to communicate with the product-service over REST.
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 3,
    }),
  ],
  controllers: [OrderController],
  providers: [OrderService, ProductClient],
})
export class OrderModule {}
