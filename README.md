# ShopLedger Counter Rescue

ShopLedger is a small Node.js and Express point-of-sale app for checkout, inventory, GST invoices, and customer credit ledgers. **Counter Rescue** helps a cashier respond to an out-of-stock item with alternatives that have the same GST percentage and enough sellable stock. It prefers products from the same category and shows the unit-price difference before GST and coupons; the cashier confirms the swap with the customer.

## Run locally

```powershell
npm install
npm start
```

Open `http://localhost:3000`. The app uses `data/db.json` when present. That local file is ignored by Git. A clean checkout starts from the sanitized product-only `data/db.example.json` catalog.

Run the built-in checks with `npm test`.

## Public demo

The included `render.yaml` configures a read-only Render demo. It serves the product catalog and checkout price preview; order, cancellation, and settlement writes are blocked. The demo seed has no customer or order records. Render's free service filesystem is ephemeral, so it is not suitable for real POS transactions or persistent shop data.

Do not commit `data/db.json`, customer records, credentials, or real transaction data. The admin export stays disabled unless an `ADMIN_KEY` environment variable is set.
