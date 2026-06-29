import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

/**
 * In-memory product store.
 *
 * A Map keyed by id gives O(1) reads/writes and keeps the service swappable
 * for a real repository (TypeORM/Mongoose) later — the public method shape
 * mirrors a typical repository interface.
 */
@Injectable()
export class ProductService {
  private readonly products = new Map<string, Product>();
  private skuCounter = 1000;

  create(dto: CreateProductDto): Product {
    const now = new Date().toISOString();
    const product: Product = {
      id: randomUUID(),
      sku: `SKU-${this.skuCounter++}`,
      name: dto.name,
      description: dto.description,
      category: dto.category,
      price: dto.price,
      currency: dto.currency ?? 'USD',
      stock: dto.stock,
      createdAt: now,
      updatedAt: now,
    };
    this.products.set(product.id, product);
    return product;
  }

  findAll(): Product[] {
    return [...this.products.values()];
  }

  findOne(id: string): Product {
    const product = this.products.get(id);
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  update(id: string, dto: UpdateProductDto): Product {
    const product = this.findOne(id);
    const updated: Product = {
      ...product,
      ...dto,
      updatedAt: new Date().toISOString(),
    };
    this.products.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    if (!this.products.delete(id)) {
      throw new NotFoundException(`Product ${id} not found`);
    }
  }

  /**
   * Atomically decrement stock for an order. Throws if a product is missing
   * or has insufficient stock — used by the order flow to keep inventory sane.
   */
  decrementStock(id: string, quantity: number): Product {
    const product = this.findOne(id);
    if (product.stock < quantity) {
      throw new NotFoundException(
        `Insufficient stock for product ${id}: have ${product.stock}, need ${quantity}`,
      );
    }
    return this.update(id, { stock: product.stock - quantity });
  }
}
