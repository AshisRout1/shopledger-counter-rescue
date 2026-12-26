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
2. **Plan:** Keep the customer in control, preserve checkout’s existing tax and coupon calculations, and show the alternative’s price impact before selection. Acceptance checks are same GST rate, enough unreserved units, same-category-first ranking, and an unchanged bill when no valid candidate exists.
3. **Design:** Put candidate filtering, ranking, quantity normalization, stale-choice validation, and draft quantity transfer in `public/js/counter-rescue.js`. Both the browser app and Node tests use this module.
4. **Build:** `public/index.html` loads `public/js/counter-rescue.js` before `public/js/app.js`. The cashier chooses “Swap in”; the app revalidates the candidate against current draft quantities before updating the bill preview. Product text is escaped and swap buttons have product-specific accessible labels. In the sample catalog, ₹85 jaggery can be swapped for same-slab Poha at ₹48 or Toor Dal at ₹165, with the price difference shown before checkout.
5. **Test:** `test/counter-rescue.test.js` covers escaped product text, the GST slab, exact stock boundary, quantities already in the cart, category/price ranking, empty results, stale choices, and non-mutating draft transfer. `npm test` passed 16 tests on Node 24.21.0; both browser scripts pass `node --check`.
6. **Review:** Tests use in-memory fixtures and do not read or write `data/db.json`. No dependency was added. The live app uses the sanitized demo catalog; demo mode blocks API writes other than pricing preview.
7. **Deploy:** Pushed the public repository to GitHub and deployed the Node/Express app to Render. The live page showed 12 SKUs and the balanced reconciliation indicator. The deployment is free-tier and may sleep while idle.
8. **Automate:** `.github/workflows/test.yml` runs `npm test` and browser-script syntax checks on pushes and pull requests to `main`, using Node 24 and 26. Render is connected to `main` and automatically deploys successful source updates.

## Judging evidence

| Criterion | Evidence in this project |
| --- | --- |
| Lifecycle coverage and depth | The eight stages connect the cashier problem to explicit acceptance checks, a shared decision module, focused tests, review, and a live deployment. |
| Codex capability use and fit | Codex inspected the app, extracted and tested the decision logic, added CI, updated project documentation, and verified GitHub and Render deployment state. |
| Model and reasoning-effort discipline | Work used the GPT-6-based Codex runtime. The session did not expose a numeric reasoning-effort setting, so none is claimed. No subagents or new dependencies were used. |
| Working result and engineering craft | Public Git history, `AGENTS.md`, a runnable app, demo-safe data handling, and a working Render URL are included above. |
| Problem worth solving and originality | Counter Rescue addresses a real point-of-sale interruption and makes GST compatibility, price impact, and customer confirmation explicit. |

## Known limits

The shared selection and swap rules have automated unit coverage, but browser rendering and keyboard/screen-reader flows do not yet have end-to-end tests. The static `docs/index.html` demo remains a separate, simplified illustration. The live free-tier deployment is for review with sample data, not persistent real transactions. No claim is made that the deployment is suitable for production accounting or GST compliance.
