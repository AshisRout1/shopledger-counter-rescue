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

These stages use the challenge's required names and describe the work visible in this repository.

1. **Understand:** Traced the stockout journey through `public/`, `routes/products.js`, and `lib/inventory.js`. A replacement can lose the sale or surprise the customer if it is unavailable, has a different GST rate, or changes the price without warning.
2. **Plan:** Keep the customer in control and leave checkout's pricing rules intact. Acceptance checks: same GST rate, enough unreserved units for the requested quantity, same-category-first ranking, price difference shown before selection, stale choices rejected, and no bill change when there is no valid candidate.
3. **Build:** Implemented the selection rules in `public/js/counter-rescue.js` and connected them through `public/index.html` and `public/js/app.js`. The cashier reviews alternatives and chooses whether to swap; the app rechecks stock before changing the draft bill. Product text is escaped and swap buttons have product-specific accessible labels.
4. **Test:** `test/counter-rescue.test.js` covers safe text, same-GST filtering, exact stock boundaries, quantities already in the cart, ranking, empty results, stale choices, and non-mutating draft transfer. The full suite passed 16 tests on Node 24.21.0; browser scripts passed `node --check`. GitHub Actions runs the suite on Node 24 and 26.
5. **Review:** Checked that unit tests use in-memory fixtures and do not read or write `data/db.json`; no dependency was added. The public deployment uses a sanitized sample catalog and demo mode blocks API writes other than pricing preview. Known browser accessibility and end-to-end test gaps are listed below.
6. **Document:** This evidence pack records the problem, acceptance checks, lifecycle evidence, model disclosure, links, and limits. `README.md` documents setup, tests, demo behavior, and data handling; `AGENTS.md` gives repository-specific contributor guidance.
7. **Ship:** Published the repository and commit history on GitHub, then deployed commit `ce49142` to Render. Render reported the deployment as live; the public POS page loaded with the sample catalog and billing controls. The service is free-tier and may sleep while idle.
8. **Automate:** `.github/workflows/test.yml` runs `npm test` and browser-script syntax checks on pushes and pull requests to `main`, using Node 24 and 26. The Render service can be deployed from the connected GitHub repository; deployment status is visible in the Render dashboard.

## Judging evidence

| Criterion | Evidence in this project |
| --- | --- |
| Lifecycle coverage and depth | The eight stages connect the cashier problem to explicit acceptance checks, a shared decision module, focused tests, review, and a live deployment. |
| Codex capability use and fit | Codex inspected the app, extracted and tested the decision logic, added CI, updated project documentation, and verified GitHub and Render deployment state. |
| Model and reasoning-effort discipline | Work used Codex with the GPT-6 model family. A numeric reasoning-effort setting and token count were not exposed in the available session evidence, so none is claimed. No subagents or new dependencies were used. |
| Working result and engineering craft | Public Git history, `AGENTS.md`, a runnable app, demo-safe data handling, and a working Render URL are included above. |
| Problem worth solving and originality | Counter Rescue addresses a real point-of-sale interruption and makes GST compatibility, price impact, and customer confirmation explicit. |

## Known limits

The shared selection and swap rules have automated unit coverage, but browser rendering and keyboard/screen-reader flows do not yet have end-to-end tests. The static `docs/index.html` demo remains a separate, simplified illustration. The live free-tier deployment is for review with sample data, not persistent real transactions. No claim is made that the deployment is suitable for production accounting or GST compliance.

## Evidence boundaries

This pack is a project-level summary, not a transcript export. It does not claim to contain every chat message, response, timestamp, token count, or hidden runtime setting. It records the model family and capabilities that can be stated from the available session and repository evidence; unavailable metrics are explicitly left unclaimed.
