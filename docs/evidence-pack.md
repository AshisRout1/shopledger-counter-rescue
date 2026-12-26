# Codex Evidence Pack: Stock and Cancellation

## Project problem

The selected ShopLedger problem is inventory integrity across checkout and cancellation. Before the fix, checkout rejected an order that used exactly all sellable units, checked duplicate lines independently (allowing their combined quantity to exceed stock), and cancellation failed to restore sold units because order lines contain `id` while `inventory.release()` looked for `productId`. Cancellation also reduced `reserved`, even though checkout had reduced physical `stock`.

## Eight-stage lifecycle

The challenge page asks for all eight lifecycle stages but does not publish canonical stage names. This evidence pack uses the working sequence **Understand, Plan, Design, Build, Test, Review, Deploy, Automate**.

1. **Understand:** Read the workshop’s Stock & cancellation ticket and traced checkout through `routes/orders.js`, `lib/inventory.js`, and cancellation through `lib/orders.js`.
2. **Plan:** Cover exact-stock acceptance, aggregate duplicate lines, stock restoration, unchanged reservations, and one-time Khata reversal.
3. **Design:** Aggregate requested quantities by product before comparing with sellable stock. Accept `requested <= sellable`. On cancellation, add order quantities back to physical stock and leave reservations alone.
4. **Build:** Updated `lib/inventory.js`; added focused in-memory cases in `test/inventory.test.js`. No production data is used by the tests.
5. **Test:** The new tests reproduced four failures before the fix. After the fix, `node --test` and `npm test` each pass 9 tests.
6. **Review:** Confirmed `orders.cancel()` remains idempotent and still reverses a Khata debit once. No dependencies were added, and `data/db.json` is not read or written by the new tests.
7. **Deploy:** The app remains a runnable local release: run `npm start` (default port 3000, configurable with `PORT`). No public deployment was made.
8. **Automate:** Changed the `npm test` script to run Node’s built-in test runner, so the stock and invoice regressions run with one command.

## Codex use and model record

- Capabilities used: source inspection, workshop/challenge research, test-first regression work, code editing, and terminal verification.
- Model: GPT-6-based Codex runtime. The repository and session do not expose a separate reasoning-effort value, so none is claimed here.
- No subagents or new dependencies were used.

## Submission readiness

`AGENTS.md` and a runnable local app are present. This ZIP-extracted checkout has no Git metadata, so it does not yet provide the public GitHub repository or commit history requested by the challenge. External publication and deployment remain separate steps.

## Out-of-the-box product iteration: Counter Rescue

- **Understand / Plan:** A stockout at the counter interrupts a sale; an unreviewed substitute could change both the item and its GST treatment.
- **Design / Build:** The POS now offers a cashier-confirmed substitute flow for out-of-stock items. It filters to products with the same GST percentage and enough sellable stock, ranks the same category first and then the closest unit price, and shows the price-rate difference before GST and coupon. Choosing a substitute updates the draft bill and checkout preview; the cashier remains responsible for confirming it with the customer.
- **Review / Test:** `node --check public/js/app.js` passed. This iteration has not had browser interaction or a dedicated regression test run yet.
- **Scope:** Browser UI only; no new dependency, route, or persistent-data change.
