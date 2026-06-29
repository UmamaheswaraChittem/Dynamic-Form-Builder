/**
 * Order domain entities.
 *
 * An order has one or more line items. Each line item captures a snapshot of
 * the product (name/price/sku) at purchase time — so the order record stays
 * meaningful even if the product later changes or is deleted. This is the
 * standard "denormalize for history" pattern in order systems.
 */
export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export class Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  currency: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}
