# Microservice-based Application

A full-stack assignment in two parts:

1. **Backend** — two **NestJS microservices** (Product & Order) that expose REST
   APIs and **communicate with each other over HTTP** to create orders from
   products.
2. **Client** — a responsive **Next.js + TypeScript** app that renders a
   **JSON-driven dynamic form** with **Material UI** and **React Hook Form**,
   persisting data to **localStorage**.

```
microservice-assignment/
├── backend/
│   ├── product-service/   # Product management microservice (port 3001)
│   └── order-service/     # Order management microservice  (port 3002)
│       └── talks to product-service over REST to build orders
└── client/                # Next.js dynamic-form app        (port 3000)
```

---

## Architecture

```
                 ┌─────────────────────────┐
                 │  Next.js Client (3000)  │
                 │  dynamic JSON form +    │
                 │  MUI + React Hook Form  │
                 └─────────────┬───────────┘
                               │ REST
            ┌──────────────────┴───────────────────┐
            ▼                                       ▼
 ┌─────────────────────┐                ┌─────────────────────┐
 │ product-service     │   REST (HTTP)  │ order-service       │
 │ (NestJS, :3001)     │ ◀───────────── │ (NestJS, :3002)     │
 │ CRUD /products      │                │ CRUD /orders        │
 │ in-memory store     │                │ in-memory store     │
 └─────────────────────┘                └─────────────────────┘
```

**Why REST between services?** The order-service holds a thin typed HTTP client
(`ProductClient`) that calls the product-service to (a) validate that products
exist, (b) check stock, and (c) reserve stock when an order is confirmed. This
keeps the two services fully decoupled — no shared database, no shared package.

---

## Prerequisites

- **Node.js ≥ 18** (developed on Node 24)
- **npm ≥ 9**

---

## Quick start (run all three at once)

From the repository root:

```bash
# 1. Install dependencies for root + both services + client
npm run install:all

# 2. Start product-service, order-service and the client together
npm run dev
```

- Client:          http://localhost:3000
- Product service: http://localhost:3001/api/products
- Order service:   http://localhost:3002/api/orders

> `npm run dev` uses [`concurrently`](https://www.npmjs.com/package/concurrently)
> to launch all three with colour-coded logs.

---

## Running each part individually

### Product service
```bash
cd backend/product-service
npm install
npm run start:dev        # http://localhost:3001/api
```

### Order service
```bash
cd backend/order-service
npm install
npm run start:dev        # http://localhost:3002/api
```
> The order-service reads `PRODUCT_SERVICE_URL` (default
> `http://localhost:3001/api`). Copy `.env.example` to `.env` to override.

### Client
```bash
cd client
npm install
npm run dev              # http://localhost:3000
```

---

## API reference

### Product service — `http://localhost:3001/api`

| Method | Path                              | Description                         |
|--------|-----------------------------------|-------------------------------------|
| POST   | `/products`                       | Create a product                    |
| GET    | `/products`                       | List all products                   |
| GET    | `/products/:id`                   | Get one product                     |
| PATCH  | `/products/:id`                   | Update a product                    |
| DELETE | `/products/:id`                   | Delete a product                    |
| POST   | `/products/:id/decrement-stock`   | Reserve stock (used by order-svc)   |

**Product schema**
```jsonc
{
  "id": "uuid",
  "sku": "SKU-1000",
  "name": "Mechanical Keyboard",
  "description": "RGB hot-swap",
  "category": "Peripherals",
  "price": 129.99,
  "currency": "USD",
  "stock": 10,
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601"
}
```

### Order service — `http://localhost:3002/api`

| Method | Path           | Description                                   |
|--------|----------------|-----------------------------------------------|
| POST   | `/orders`      | Create an order (calls product-service)       |
| GET    | `/orders`      | List all orders (with product line items)     |
| GET    | `/orders/:id`  | Get one order                                 |
| PATCH  | `/orders/:id`  | Update order status (CONFIRMED / CANCELLED)   |
| DELETE | `/orders/:id`  | Delete an order                               |

**Order schema** — each line item snapshots the product at purchase time:
```jsonc
{
  "id": "uuid",
  "customerName": "Ada Lovelace",
  "customerEmail": "ada@example.com",
  "items": [
    {
      "productId": "uuid",
      "sku": "SKU-1000",
      "name": "Mechanical Keyboard",
      "unitPrice": 129.99,
      "quantity": 2,
      "lineTotal": 259.98
    }
  ],
  "currency": "USD",
  "totalAmount": 259.98,
  "status": "CONFIRMED",
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601"
}
```

---

## End-to-end example (cross-service order creation)

```bash
# 1. Create a product
curl -X POST http://localhost:3001/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Mechanical Keyboard","price":129.99,"currency":"USD","stock":10}'
# → returns { "id": "<PRODUCT_ID>", ... }

# 2. Create an order referencing that product (order-service calls product-service)
curl -X POST http://localhost:3002/api/orders \
  -H "Content-Type: application/json" \
  -d '{
        "customerName":"Ada Lovelace",
        "customerEmail":"ada@example.com",
        "items":[{"productId":"<PRODUCT_ID>","quantity":2}]
      }'
# → order is enriched with product name/price/sku and total; product stock drops to 8

# 3. See created orders (with their product line items)
curl http://localhost:3002/api/orders

# 4. See products
curl http://localhost:3001/api/products
```

---

## Client — Dynamic JSON-driven form

The client renders a signup form **entirely from a JSON schema**
(`client/src/data/formSchema.ts`, taken verbatim from the assignment):

- **Field types**: `TEXT`, `LIST` (dropdown), `RADIO` — each maps to a different
  MUI component but shares the same props (label, defaultValue, required, options).
- **Schema Designer panel**: edit the schema live — rename a label, toggle
  required, edit options, or **flip `fieldType` from LIST to RADIO** (and back) —
  and the form on the right **re-renders instantly** with the new component type.
- **Validation** (React Hook Form + Zod) is **rebuilt from the schema** on every
  change: required/optional, TEXT min/max length, email format, and
  list/radio "must be a valid option".
- **Data persistence**: both the edited schema and every form submission are
  saved to **localStorage**, so they survive a page refresh.

### Requirement mapping

| Requirement | Where |
|---|---|
| Signup form: Full Name, Email, Gender (+ Love React?) | `src/data/formSchema.ts` |
| Proper validation (React Hook Form) | `src/components/DynamicForm.tsx`, `src/lib/formUtils.ts` |
| Fields dynamic based on JSON | `src/components/DynamicField.tsx` |
| Change `fieldType` TEXT/LIST/RADIO → re-render | `src/components/SchemaDesigner.tsx` + `DynamicField` |
| Change label / required from JSON | `SchemaDesigner` (live) / `formSchema.ts` |
| MUI styling & responsiveness | `src/theme/ThemeRegistry.tsx`, responsive flex layout in `page.tsx` |
| Data persistence (localStorage) | `src/lib/useLocalStorage.ts` |

---

## Tech stack

- **Backend**: NestJS 11, `@nestjs/axios` (inter-service HTTP), `class-validator`
  / `class-transformer` (DTO validation), in-memory stores.
- **Client**: Next.js 15 (App Router), TypeScript, Material UI 6, React Hook Form
  7, Zod.

## Design notes

- **In-memory persistence** keeps the demo zero-setup. Each service's store is a
  `Map` behind a service class whose methods mirror a repository interface, so
  swapping in TypeORM/Mongoose later is a localized change.
- **Order line items are denormalized** (they snapshot product name/price) so an
  order stays readable even if the product is later changed or deleted.
- **Validation is centralized** via global `ValidationPipe` (`whitelist` +
  `forbidNonWhitelisted`) so unknown/invalid payloads are rejected at the edge.
```
