# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Node.js/Express POS application. `server.js` configures Express and mounts the API routers in `routes/`. Business logic is in `lib/` (pricing, tax, coupons, inventory, Khata ledger, orders, reports, invoices, dates, and JSON persistence). Browser assets are in `public/`, with `index.html`, `js/app.js`, and `css/style.css`. Runtime data is stored in `data/db.json`; shop and business defaults are in `config.js`. Built-in Node tests are in `test/`; project and challenge notes are in `docs/`.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and serves the app on port 3000 by default (or `PORT` if set).
- `npm test` runs the built-in Node test runner over `test/*.test.js`.

Dependencies are declared in `package.json`. Tests use only `node:test` and `node:assert`; no test dependencies are required.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require`, `module.exports`), two-space indentation, semicolons, and single-quoted strings. Use lower-case filenames such as `pricing.js` and route paths consistent with existing plural resource endpoints (`/orders`, `/customers`). Keep HTTP handling in `routes/` and reusable business rules in `lib/`. No formatter or linter is currently configured; keep changes consistent with nearby code.

## Testing Guidelines

Use `node:test` and `node:assert/strict` for regression coverage. Name files `*.test.js`, keep fixtures in memory, and run `npm test` (or `node --test`) from the project root. Avoid reading or writing `data/db.json` from unit tests. GitHub Actions repeats the suite on Node 24 and 26 and syntax-checks browser scripts.

## Commit & Pull Request Guidelines

The current history uses short, imperative summaries such as `Build Counter Rescue POS demo` and `Publish interactive Counter Rescue preview`. Keep commits focused and use the same style. Pull requests should explain the behavior change, list verification performed, and include screenshots for visible UI changes. Call out any changes to `data/db.json` structure or business rules.

## Security & Data Handling

`data/db.json` is the application’s persistent store and is rewritten as a whole file. Avoid committing real customer or transaction data. Keep credentials and admin access keys out of source control; review `config.js` and export endpoints carefully when changing access behavior.
