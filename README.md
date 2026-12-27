# ShopLedger Counter Rescue

ShopLedger is a small Node.js and Express point-of-sale app for checkout, inventory, GST invoices, and customer credit ledgers. **Counter Rescue** helps a cashier respond to an out-of-stock item with alternatives that have the same GST percentage and enough sellable stock. It prefers products from the same category and shows the unit-price difference before GST and coupons; the cashier confirms the swap with the customer.

## Run locally

```powershell
npm install
npm start
```

Open `http://localhost:3000`. The app uses `data/db.json` when present. That local file is ignored by Git. A clean checkout starts from the sanitized product-only `data/db.example.json` catalog.

Run the built-in test suite with `npm test`. It covers inventory, invoice pricing, and Counter Rescue candidate selection and draft swaps. GitHub Actions runs those tests plus browser-script syntax checks on pushes and pull requests to `main`.

## Live preview

The full Node/Express demo is live on Render: [shopledger-counter-rescue.onrender.com](https://shopledger-counter-rescue.onrender.com/). It runs with `SHOPLEDGER_DEMO_MODE=true` and a sanitized 12-SKU catalog. Demo mode blocks API writes other than pricing preview, so do not use it for real sales. Render's free instance can sleep while idle.

The static Counter Rescue interaction is in `docs/index.html` as an in-memory simulation; it does not collect customer data or save orders.

## Build challenge evidence

The [Codex evidence pack](docs/evidence-pack.md) maps the project to the challenge's eight stages, lists the repository and live links, and records model disclosure and known limits. A [PDF copy for the submission form](docs/evidence-pack.pdf) is included too.

Do not commit `data/db.json`, customer records, credentials, or real transaction data. The admin export stays disabled unless an `ADMIN_KEY` environment variable is set.
