# Product Service

NestJS REST microservice for **product management**. Part of the
[microservice-assignment](../../README.md) monorepo.

- **Port**: `3001` (override with `PRODUCT_SERVICE_PORT`)
- **Base URL**: `http://localhost:3001/api`
- **Storage**: in-memory `Map` (see `src/product/product.service.ts`)

## Run

```bash
npm install
npm run start:dev     # watch mode
# or
npm run build && npm run start:prod
```

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/products` | Create a product |
| GET    | `/products` | List products |
| GET    | `/products/:id` | Get a product |
| PATCH  | `/products/:id` | Update a product |
| DELETE | `/products/:id` | Delete a product |
| POST   | `/products/:id/decrement-stock` | Reserve stock (called by order-service) |

Create payload:
```json
{ "name": "Keyboard", "price": 129.99, "currency": "USD", "stock": 10 }
```
