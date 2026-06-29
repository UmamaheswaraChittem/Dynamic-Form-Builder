import { IsIn, IsOptional, IsString } from 'class-validator';
import { OrderStatus } from '../entities/order.entity';

/**
 * Orders are mostly immutable once created; the realistic mutable field is
 * status (e.g. confirm / cancel). We keep this DTO narrow on purpose.
 */
export class UpdateOrderDto {
  @IsOptional()
  @IsString()
  @IsIn(['PENDING', 'CONFIRMED', 'CANCELLED'])
  status?: OrderStatus;
}
