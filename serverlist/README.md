# Server Side

## Product API

This project includes a MongoDB-backed product CRUD API. Set `MONGODB_URI` in
the environment, then run `npm start`. The server listens on port `3000`
unless `PORT` is set.

Routes:

- `POST /api/products` creates a product (`name`, `sku`, and `price` required;
  `stock` defaults to `0`). Optional fields: `description`, `category`,
  `currency` (defaults to `USD`), and `isActive`.
- `GET /api/products` lists products. Supports `page`, `limit` (max 100),
  `category`, `isActive`, and `search` query parameters.
- `GET /api/products/:id` retrieves one product.
- `PATCH /api/products/:id` updates supplied product fields.
- `DELETE /api/products/:id` deletes a product and returns `204`.
- `GET /health` checks that the HTTP server is responding.

Example create request:

```http
POST /api/products
Content-Type: application/json

{"name":"Desk lamp","sku":"LAMP-001","price":29.99,"stock":12,"category":"Lighting"}
```
