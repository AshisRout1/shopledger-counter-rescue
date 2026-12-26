# Codex Evidence Pack: Counter Rescue

## Submission links

- **Public repository and commit history:** [AshisRout1/shopledger-counter-rescue](https://github.com/AshisRout1/shopledger-counter-rescue)
- **Live app:** [shopledger-counter-rescue.onrender.com](https://shopledger-counter-rescue.onrender.com/)
- **Contributor guide:** [AGENTS.md](../AGENTS.md)
- **Runnable release:** `npm install && npm start` (default `http://localhost:3000`)

The Render service uses the free plan and `SHOPLEDGER_DEMO_MODE=true`. Its public catalog contains 12 sanitized sample SKUs. It is a demo, not a production POS: writes are blocked in demo mode and the free service may sleep while inactive.

## Problem and outcome

A cashier can lose a sale when a requested item is out of stock. A careless substitute can also change the GST slab or surprise the customer with a different price. **Counter Rescue** proposes only in-stock products with the same GST rate, prefers the same category and nearest unit price, and shows the price difference. The cashier chooses the replacement and confirms it with the customer; the app does not silently substitute goods.

## Eight lifecycle stages

The challenge requires eight stages. The workshop page did not provide canonical labels, so this pack uses the sequence below.

1. **Understand:** Traced the stockout journey through `public/`, `routes/products.js`, and `lib/inventory.js`; identified GST rate and sellable stock as constraints for a safe replacement.
2. **Plan:** Keep the customer in control, preserve checkout’s existing tax and coupon calculations, and make the alternative’s price impact visible before selection.
3. **Design:** Filter candidates by equal `gstRate` and sufficient sellable quantity; rank same-category matches first, then by price distance.
4. **Build:** Added the Counter Rescue interaction to `public/index.html`, `public/js/app.js`, and `public/css/style.css`. The flow updates the draft bill and checkout preview after cashier selection.
5. **Test:** `node --check public/js/app.js` passed during implementation. The live deployment was opened in Edge and verified to load the catalog and show “Invoices & Ledger Balanced.” This UI feature does not yet have dedicated automated regression coverage.
6. **Review:** No dependency was added for this feature. The live app uses the sanitized demo catalog; `data/db.json` is ignored and was not published. Demo mode blocks API writes other than pricing preview.
7. **Deploy:** Pushed the public repository to GitHub and deployed the Node/Express app to Render. The live page showed 12 SKUs and the balanced reconciliation indicator. The deployment is free-tier and may sleep while idle.
8. **Automate:** Render is connected to the GitHub `main` branch for deploys. `npm test` runs the repository’s built-in Node test suite; local development uses `npm start`.

## Judging evidence

| Criterion | Evidence in this project |
| --- | --- |
| Lifecycle coverage and depth | The eight stages above link the cashier problem to constraints, design, implementation, verification, and deployment. |
| Codex capability use and fit | Codex inspected the app, traced business logic, edited the UI and project documentation, used built-in checks, and drove the Render setup and live browser verification. |
| Model and reasoning-effort discipline | Work used the GPT-6-based Codex runtime. The session did not expose a numeric reasoning-effort setting, so none is claimed. No subagents or new dependencies were used. |
| Working result and engineering craft | Public Git history, `AGENTS.md`, a runnable app, demo-safe data handling, and a working Render URL are included above. |
| Problem worth solving and originality | Counter Rescue addresses a real point-of-sale interruption and makes GST compatibility, price impact, and customer confirmation explicit. |

## Known limits

Counter Rescue has syntax verification but no dedicated automated UI regression test yet. The live free-tier deployment is for review with sample data, not persistent real transactions. No claim is made that the deployment is suitable for production accounting or GST compliance.
