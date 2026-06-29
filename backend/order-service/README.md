# Order Service

NestJS REST microservice for **order management**. Part of the
[microservice-assignment](../../README.md) monorepo.

It **communicates with the product-service over HTTP** (via a typed
`ProductClient`) to validate products, check stock, and reserve stock when an
order is created.

- **Port**: `3002` (override with `ORDER_SERVICE_PORT`)
- **Base URL**: `http://localhost:3002/api`
- **Depends on**: product-service at `PRODUCT_SERVICE_URL`
  (default `http://localhost:3001/api`)
- **Storage**: in-memory `Map` (see `src/order/order.service.ts`)

## Run

```bash
cp .env.example .env   # optional: override ports / product-service URL
npm install
npm run start:dev      # watch mode
```

> Start the **product-service first** so order creation can reach it.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/orders` | Create an order (calls product-service) |
| GET    | `/orders` | List orders with product line items |
| GET    | `/orders/:id` | Get an order |
| PATCH  | `/orders/:id` | Update order status |
| DELETE | `/orders/:id` | Delete an order |

Create payload:
```json
{
  "customerName": "Ada Lovelace",
  "customerEmail": "ada@example.com",
  "items": [{ "productId": "<PRODUCT_ID>", "quantity": 2 }]
}
```
