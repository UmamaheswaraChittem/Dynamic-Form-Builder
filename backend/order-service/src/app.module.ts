import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OrderModule } from './order/order.module';

@Module({
  imports: [
    // Loads PRODUCT_SERVICE_URL etc. from the environment / .env file.
    ConfigModule.forRoot({ isGlobal: true }),
    OrderModule,
  ],
})
export class AppModule {}
