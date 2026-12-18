# SalesPulse Pro

[Open the live dashboard](https://kanishkfinds.github.io/SalesPulse-Pro/) · [Forecast performance](#forecast-performance) · [Future scope](#future-scope) · [Run locally](#run-locally)

**How much stock should a retailer plan for next month, and how much confidence should they place in the forecast?** SalesPulse Pro connects daily sales, inventory cover and forecast errors so a planner can investigate that question from one dashboard.

Explore three years of synthetic Indian retail sales, compare forecasts and simulate changes to pricing and supply. The demo has 194,552 single-product orders, 500 products, 30 stores and 20 cities. No external API or customer data is required.

![Executive overview](docs/overview.png)

## Forecast performance

**Linear regression reduced 30-day revenue WAPE by 37.4% relative to repeating the previous week.** Its daily revenue forecasts missed by ₹60,216 on average in absolute terms. Across the same 120 test days, it underestimated total revenue by 1.40%. Those numbers answer different questions. Daily misses matter for staffing and replenishment, while the net shortfall matters for budgeting.

| National target · 30 days | Seasonal baseline WAPE | Linear regression WAPE | Relative error reduction | Average daily miss | Signed bias |
|---|---:|---:|---:|---:|---:|
| Revenue | 17.69% | **11.06%** | 37.4% | ₹60,216 | −1.40% |
| Units sold | 17.30% | **10.90%** | 37.0% | 44.2 units | −1.50% |

The revenue improvement is **6.62 percentage points**. Dividing that difference by the baseline error gives the relative reduction. Calculations use unrounded scores. These results describe synthetic national sales, so they cannot establish expected performance at a real store.

### Choosing a model for the planning horizon

**Auto** selects the lowest weighted absolute percentage error (WAPE) separately for each target and horizon. Each column below scores the first *H* days after each forecast date.

| Horizon | Best revenue model | WAPE | Best unit model | WAPE |
|---|---|---:|---|---:|
| 7 days | K-nearest neighbors | 12.67% | XGBoost | 10.44% |
| 14 days | Linear regression | 12.23% | Gradient boosting | 11.63% |
| 30 days | Linear regression | 11.06% | Linear regression | 10.90% |
| 60 days | Linear regression | 11.36% | Linear regression | 10.82% |
| 90 days | Linear regression | 11.09% | Linear regression | 10.58% |

A buyer placing a weekly order would start with XGBoost for units. A monthly planner would start with linear regression. The longer windows include more test days, so a lower 90-day score does not imply that day 90 is easier to forecast than day 7.

### Reading the model leaderboard

Let **error = forecast − actual**. The examples below use the 30-day revenue results for linear regression.

| Metric | How it is calculated | What it tells a planner |
|---|---|---|
| **MAE** · mean absolute error | Average absolute daily error | **₹60,216** gives the typical size of a miss in business units. |
| **RMSE** · root mean squared error | Square root of the average squared error | **₹77,423** gives larger misses more influence. Inspect high-error days before planning peak capacity. |
| **R²** · coefficient of determination | One minus squared error divided by total squared deviation from the actual mean | **0.593** means the model reduced squared error by 59.3% compared with predicting the test mean. Negative values indicate worse performance than that reference. |
| **MAPE** · mean absolute percentage error | Average of daily absolute error divided by daily actuals, expressed as a percentage | **11.23%** gives each day equal weight. Zero sales make this ratio undefined, and very small sales can dominate it. |
| **WAPE** · weighted absolute percentage error | Sum of absolute errors divided by total actuals, expressed as a percentage | **11.06%** means ₹11.06 of absolute daily error per ₹100 of actual revenue. Higher-volume days carry more weight. |
| **Bias** | Sum of signed errors divided by total actuals, expressed as a percentage | **−1.40%** signals underforecasting overall. Positive and negative misses can cancel, so read bias alongside MAE. |
| **Coverage** | Share of observed days inside a prediction interval | Compare observed coverage with the stated 80% or 95% level to judge how often outcomes fell outside the range. |
| **Runtime** | Elapsed seconds for four backtests and the final fit, including predictions | Compare training costs on the same hardware. The browser loads saved predictions. |

### How reliable are the forecast ranges?

The **95% revenue interval covered 79 of 90 days (87.78%)** for linear regression. Eleven days fell outside the range. The 80% interval covered 62 days (68.89%). Both ranges were too narrow on this evaluation window. A replenishment team should validate the upper bound against stockout costs before using it as a safety-stock rule.

### How the backtest works

1. Aggregate orders into daily national revenue and units from 18 December 2023 through 17 December 2026.
2. Train on the history available at each of four dates, spaced 90 days apart. Forecast the next 90 days without using their actual sales. The seasonal baseline repeats the last observed week.
3. Pool the first 7, 14, 30, 60 or 90 days of each window for model comparisons. The 30-day comparison therefore contains 4 × 30 daily predictions.
4. Estimate interval widths from absolute errors in the first three windows. Check coverage on the fourth full 90-day window. Widths stay constant across forecast days.
5. Refit all models on the full history for forecasts beginning 18 December 2026.

**Limits of the evidence.** Model selection and reporting use the same four windows, which can favor the winner. Several models also receive a cyclical feature used by the synthetic generator. Filtered forecasts allocate national predictions by recent sales share. Their local accuracy and interval coverage have not been measured independently.

[Full eight-model report](docs/models.md) · [Training code](train.py) · [Machine-readable scores](public/models.json)

## Business metrics

| Decision | Measure | How to read it |
|---|---|---|
| Is growth profitable? | Gross margin = (net sales − product cost) ÷ net sales | Compare margin with revenue growth to see whether discounts are eroding profit per rupee. Operating expenses are excluded. |
| Did customers spend more per order? | Average order value = net sales ÷ orders | Compare with order count to separate larger baskets from higher transaction volume. |
| Are we on plan? | Target attainment = revenue ÷ (prior-period revenue × 1.05) | 100% means the illustrative 5% growth goal was met. |
| What needs replenishment? | Days of cover = closing stock ÷ average daily units sold | The dashboard flags fewer than 7 days as critical and suggests enough units to restore 30 days of cover. Stock is national. |
| Are customers returning? | Repeat buyer rate = active buyers with multiple historical purchases ÷ active buyers | A buyer can qualify with one purchase in the selected period and an earlier purchase in matching history. |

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

## Future scope

The next priority is to test whether better forecasts lead to better inventory decisions. The following milestones are proposed work.

| Priority | Planned change | How to verify progress |
|---|---|---|
| 1 · Independent evaluation | Reserve an untouched final period, add more rolling forecast dates and remove generator-specific signals. | Compare WAPE and bias against the seasonal baseline on the untouched period, with separate results for holidays and ordinary days. |
| 2 · Better uncertainty estimates | Calibrate intervals separately for short and long horizons, then monitor them as demand changes. | Track 80% and 95% coverage alongside average interval width so wider ranges cannot hide poor precision. |
| 3 · Store and product forecasts | Train local models for stores and products with sufficient history. Reconcile their totals with regional and national forecasts. | Compare local errors against today’s sales-share allocation and check that all totals agree. |
| 4 · Inventory decisions | Add supplier lead times, open purchase orders, stockout history and holding costs. Compare reorder policies in a historical simulation. | Measure fill rate, stockout days and carrying cost against the current 30-day rule. |
| 5 · Real data and monitoring | Move confidential orders behind authenticated APIs, restrict store access by role and schedule input validation and retraining. | Test access boundaries, reject stale or duplicate records and alert when live errors exceed agreed thresholds. |

## Run locally

Use Node 24 and a modern browser with Object.groupBy support.

```sh
npm ci
npm test
npm run dev
```

Run `npm run offline` to generate a self-contained HTML copy in output/.

Run `npm run build` and `npx vite preview` to test the static site. Relative URLs work under a GitHub Pages project path. The application fetches JSON via HTTP.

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

## Data and map notes

All visitors receive the full synthetic dataset. Keep confidential records out of the public build. The India outline uses public-domain [Natural Earth](https://www.naturalearthdata.com/) data. Boundaries are illustrative.
