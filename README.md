# SalesPulse Pro

Explore three years of synthetic Indian retail sales, compare forecasts and simulate changes to pricing and supply. The demo has 194,552 single-product orders, 500 products, 30 stores and 20 cities. No external API or customer data is required.

![Executive overview](docs/overview.png)

## Run locally

Use Node 24 and a modern browser with Object.groupBy support.

```sh
npm ci
npm test
npm run dev
```

Run `npm run offline` to generate a self-contained HTML copy in output/.

Run `npm run build` and `npx vite preview` to test the static site. Relative URLs work under a GitHub Pages project path. The application fetches JSON via HTTP.

## Explore

* **Overview** — Compare equal periods. Select a donut segment to filter the dashboard. Open the bell for sales deviations, inventory alerts and target progress.
* **Sales Analytics** — Review a category waterfall, seasonality, margins, discount tiers, holiday sales and period summaries.
* **Forecasting** — Choose units or INR, a model, a 7–90 day horizon and an interval. Download daily projections. The separate header export contains historical orders.
* **Products** — Sort by profit, cover or cumulative sales. ABC classes follow descending revenue. Inventory is a single national snapshot.
* **Customers** — Explore purchase frequency, first-purchase cohorts and rule-based segments. Lifetime value is a simple two-year spending projection.
* **Regions** — Select city markers to filter the store leaderboard.
* **Simulator** — Adjust six assumptions and review margins, projected sales and break-even volume.
* **ML Models** — Inspect forecast bias, errors, timing, interval coverage and tree importance.

![Filtered revenue forecast](docs/forecast.png)

## Pipeline

```mermaid
flowchart LR
  A[Seeded generator] --> B[Orders and catalog]
  B --> C[Python rolling backtests]
  C --> D[Forecasts and diagnostics]
  B --> E[React dashboard]
  D --> E
  E --> F[GitHub Actions]
  F --> G[GitHub Pages]
```

The data files are checked in. Regenerate from the repository root with Python 3.12 on Linux.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python generate.py
.venv/bin/python train.py
npm test
```

Training runtimes vary. [Analysis notebook](docs/analysis.ipynb) · [Data dictionary](docs/data.md) · [Backtest report](docs/models.md)

## Publishing

The Pages workflow tests and builds pull requests and deploys main. Choose GitHub Actions as the Pages source. For the intended account, `./publish.sh` checks the active GitHub CLI user and origin, creates the public repository and Pages configuration if missing, then pushes main without force. The workflow uses the built-in token. Keep all personal data and secrets out of public assets.

## Scope and attribution

Independent implementation inspired by Siddhi Satav’s [SalesPulse AI](https://github.com/siddhisatav/SalesPulse-AI). The data, model outputs and UI here were built independently. India outline from [Natural Earth](https://www.naturalearthdata.com/), public domain. Boundaries are illustrative.

This is a static demonstration. All visitors receive the entire synthetic dataset. Real deployments with confidential sales would require authenticated data access and server-side authorization. Forecasts and simulated decisions have no real-world validation.
