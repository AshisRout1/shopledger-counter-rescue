# ShopLedger Counter Rescue

ShopLedger is a small Node.js and Express point-of-sale app for checkout, inventory, GST invoices, and customer credit ledgers. **Counter Rescue** helps a cashier respond to an out-of-stock item with alternatives that have the same GST percentage and enough sellable stock. It prefers products from the same category and shows the unit-price difference before GST and coupons; the cashier confirms the swap with the customer.

## Run locally

```powershell
npm install
npm start
```

Open `http://localhost:3000`. The app uses `data/db.json` when present. That local file is ignored by Git. A clean checkout starts from the sanitized product-only `data/db.example.json` catalog.

Run the built-in checks with `npm test`.

## Live preview

The Counter Rescue browser demo is published from `docs/` with GitHub Pages. It is an in-memory simulation: it collects no customer data and writes no orders. The full Node/Express app remains runnable locally; `render.yaml` describes an optional read-only Render service.

Do not commit `data/db.json`, customer records, credentials, or real transaction data. The admin export stays disabled unless an `ADMIN_KEY` environment variable is set.
