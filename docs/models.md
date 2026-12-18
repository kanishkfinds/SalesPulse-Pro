# Forecast evaluation

Four expanding training windows end 360, 270, 180 and 90 days before the end of history. Each produces 90 predictions. Rankings use the first H days of each window. The seasonal baseline repeats the previous week. Regression features include trend, weekday, annual cycles, festival season and the generator’s short cycle. This known cycle gives the models an advantage on simulated data. Prophet uses dates and observed outcomes. All models are refit on all history for deployment.

WAPE is total absolute error divided by total actuals. Bias is signed predicted minus actual volume divided by actual volume. Lower WAPE wins. The same windows are used for selection and reporting, so winning scores may be optimistic. Interval widths are pooled absolute error quantiles from the first three windows. Coverage is evaluated on the fourth window. Widths are constant across horizons. Store and category estimates allocate national predictions by historical share and have no independently validated coverage.

## Revenue

| Model | 7d WAPE | 14d | 30d | 60d | 90d | 80% coverage | 95% coverage |
|---|---|---|---|---|---|---|---|
| Linear regression | 13.36% | 12.23% | 11.06% | 11.36% | 11.09% | 68.89% | 87.78% |
| Gradient boosting | 13.19% | 12.52% | 11.99% | 12.63% | 12.53% | 62.22% | 88.89% |
| Random forest | 14.37% | 13.00% | 12.52% | 13.08% | 12.78% | 60.00% | 82.22% |
| Decision tree | 14.34% | 14.11% | 13.28% | 13.51% | 13.87% | 61.11% | 86.67% |
| Prophet | 16.13% | 15.30% | 13.56% | 13.22% | 12.94% | 67.78% | 85.56% |
| KNN | 12.67% | 14.02% | 13.85% | 14.61% | 14.61% | 58.89% | 82.22% |
| XGBoost | 12.96% | 13.20% | 14.22% | 14.32% | 14.36% | 86.67% | 94.44% |
| Seasonal naive | 19.90% | 18.97% | 17.69% | 18.24% | 17.99% | 72.22% | 90.00% |

## Units

| Model | 7d WAPE | 14d | 30d | 60d | 90d | 80% coverage | 95% coverage |
|---|---|---|---|---|---|---|---|
| Linear regression | 12.77% | 12.19% | 10.90% | 10.82% | 10.58% | 63.33% | 88.89% |
| Gradient boosting | 12.71% | 11.63% | 11.45% | 11.38% | 11.39% | 70.00% | 88.89% |
| XGBoost | 10.44% | 12.08% | 12.27% | 12.66% | 12.92% | 71.11% | 93.33% |
| Random forest | 13.97% | 13.49% | 12.73% | 12.96% | 12.78% | 61.11% | 83.33% |
| KNN | 12.40% | 13.27% | 13.26% | 14.13% | 14.37% | 58.89% | 83.33% |
| Prophet | 15.39% | 14.92% | 13.30% | 12.63% | 12.52% | 65.56% | 85.56% |
| Decision tree | 15.14% | 14.00% | 13.51% | 13.88% | 13.86% | 63.33% | 84.44% |
| Seasonal naive | 18.42% | 18.05% | 17.30% | 17.82% | 17.99% | 75.56% | 86.67% |

