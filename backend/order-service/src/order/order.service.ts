import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Order, OrderItem } from './entities/order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ProductClient } from './product.client';

@Injectable()
export class OrderService {
  private readonly orders = new Map<string, Order>();

  constructor(private readonly productClient: ProductClient) {}

  /**
   * Create an order from a list of {productId, quantity} lines.
   *
   * This is the cross-service flow:
   *  1. Resolve every product via the product-service (validate existence).
   *  2. Validate currency consistency and build priced line items.
   *  3. Reserve stock on the product-service for each line.
   *  4. Persist the enriched order locally.
   */
  async create(dto: CreateOrderDto): Promise<Order> {
    // 1 + 2: resolve and price each line item.
    const items: OrderItem[] = [];
    let currency: string | undefined;

    for (const line of dto.items) {
      const product = await this.productClient.getProduct(line.productId);
      if (!product) {
        throw new NotFoundException(
          `Product ${line.productId} does not exist`,
        );
      }
      if (product.stock < line.quantity) {
        throw new BadRequestException(
          `Insufficient stock for "${product.name}": available ${product.stock}, requested ${line.quantity}`,
        );
      }

      currency ??= product.currency;
      if (product.currency !== currency) {
        throw new BadRequestException(
          'All products in an order must share the same currency',
        );
      }

      items.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        unitPrice: product.price,
        quantity: line.quantity,
        lineTotal: this.round(product.price * line.quantity),
      });
    }

    // 3: reserve stock now that the whole order is validated.
    for (const item of items) {
      await this.productClient.decrementStock(item.productId, item.quantity);
    }

    // 4: persist.
    const now = new Date().toISOString();
    const order: Order = {
      id: randomUUID(),
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      items,
      currency: currency ?? 'USD',
      totalAmount: this.round(items.reduce((sum, i) => sum + i.lineTotal, 0)),
      status: 'CONFIRMED',
      createdAt: now,
      updatedAt: now,
    };
    this.orders.set(order.id, order);
    return order;
  }

  findAll(): Order[] {
    return [...this.orders.values()];
  }

  findOne(id: string): Order {
    const order = this.orders.get(id);
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  update(id: string, dto: UpdateOrderDto): Order {
    const order = this.findOne(id);
    const updated: Order = {
      ...order,
      ...dto,
      updatedAt: new Date().toISOString(),
    };
    this.orders.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    if (!this.orders.delete(id)) {
      throw new NotFoundException(`Order ${id} not found`);
    }
  }

  private round(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
