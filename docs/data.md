# Data dictionary

Each row in public/data.json represents one synthetic order. IDs are local to this dataset. Indexes start at zero.

| Index | Meaning |
| --- | --- |
| 0 | Days since 18 December 2023 UTC, ending 17 December 2026 |
| 1 | Product index into catalog, containing name, category index, list price in INR and closing stock |
| 2 | Store index, displayed as S101–S130. Remainder modulo 20 identifies the city |
| 3 | Synthetic buyer ID from a pool of 15,000 |
| 4 | Units |
| 5 | Net sales after discount, rounded to INR |
| 6 | Product cost for all units, INR |
| 7 | Discount in percentage points |
| 8 | Channel, online 1 or offline 0 |
| 9 | Selected holiday indicator |

Categories and cities are in cats and cities. Generated variation includes weekly peaks, festival months, selected holidays, a short cycle and growth.

Gross profit subtracts product cost. AOV divides sales by orders. Growth uses a preceding window of equal length. Targets assume 5% growth. A dash indicates an undefined percentage. The anomaly rule flags days more than two population standard deviations from mean revenue.

Stock cover divides national closing units by average selected daily units. Filtered results are illustrative because no location-specific stock ledger exists. Turnover uses closing stock as a proxy for average stock. Reorders aim for 30 days. Products without sales in the selected period are excluded.

Customer segments use matching history. Inactivity exceeds 180 days, risk exceeds 90 days, new buyers have one order, champions have at least 12 orders and ₹40,000 spend, and the remainder are classified as loyal. Cohort activity measures repeat or first purchases during the current window.

Simulation uses independent multiplicative price, discount and cost changes. Demand is capped by availability. Marketing starts at 5% of historical revenue. No causal elasticity is assumed.
