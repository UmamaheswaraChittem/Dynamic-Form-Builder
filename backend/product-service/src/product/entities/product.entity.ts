/**
 * Product domain entity.
 *
 * Schema chosen to cover common e-commerce scenarios:
 * - identity (id, sku)
 * - descriptive (name, description, category)
 * - commercial (price, currency)
 * - inventory (stock) so the order service can validate availability
 * - auditing (createdAt, updatedAt)
 */
export class Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category?: string;
  price: number;
  currency: string;
  stock: number;
  createdAt: string;
  updatedAt: string;
}
