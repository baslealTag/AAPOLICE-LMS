# ProductModel

A sample product record with name, stock code, price and stock count. It is **not part of the LMS**: it comes from the starter project, and nothing in the university data uses it.

## Who uses it and when

Only the sample `productRoutes.js` and `ProductController`. No LMS feature needs it.

## Example

```js
{ name: "Pen", sku: "PEN-001", price: 25, currency: "ETB", stock: 100, isActive: true }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | text (max length 160) | yes |  | Product name. |
| `description` | text (max length 2000) |  | `` | Longer text. |
| `sku` | text (max length 64, uppercased) | yes |  | Stock code, stored in capitals. |
| `category` | text (max length 100) |  | `` | Free-text category. |
| `price` | number (min 0) | yes |  | Price per item. |
| `currency` | text (min length 3, max length 3, uppercased) |  | `USD` | Three-letter currency code. The default is US dollars, not birr. |
| `stock` | number (min 0) | yes | `0` | Items available. |
| `isActive` | true/false |  | `true` | Whether it is offered. |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `sku` | **Unique** | Each stock code exists once. |
| `isActive`, `category`, `name` | Lookup | Lists active products of a category in name order. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

No other model points to this one.

## Known gaps in the current code

- This model, its controller and its route can probably be removed once nobody uses them as an example.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
