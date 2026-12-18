import numpy as np, pandas as pd, json, time
from sklearn.linear_model import LinearRegression
from sklearn.neighbors import KNeighborsRegressor
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import r2_score
from sklearn.preprocessing import StandardScaler
from xgboost import XGBRegressor
from prophet import Prophet

rows = np.array(json.load(open("public/data.json"))["rows"])
dates = pd.date_range("2023-12-18", periods=1186)
d = np.arange(len(dates))
x = np.column_stack(
    [
        d,
        np.eye(7)[dates.weekday],
        np.sin(d * 2 * np.pi / 365),
        np.cos(d * 2 * np.pi / 365),
        dates.month.isin([10, 11]),
        np.sin(0.31 * d),
    ]
)
features = [
    "Trend",
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun",
    "Annual sine",
    "Annual cosine",
    "Festival season",
    "Short cycle",
]
results = {}
for label, col in [("Revenue", 5), ("Units", 4)]:
    y = np.bincount(rows[:, 0], weights=rows[:, col])
    assert len(y) == 1096
    output = {}
    for name, model in zip(
        [
            "Seasonal naive",
            "Linear regression",
            "KNN",
            "Decision tree",
            "Random forest",
            "Gradient boosting",
            "XGBoost",
            "Prophet",
        ],
        [
            None,
            LinearRegression(),
            KNeighborsRegressor(14),
            DecisionTreeRegressor(max_depth=6, random_state=42),
            RandomForestRegressor(n_estimators=60, random_state=42),
            GradientBoostingRegressor(random_state=42),
            XGBRegressor(n_jobs=2, random_state=42, max_depth=3),
            "prophet",
        ],
    ):
        start = time.perf_counter()
        preds = []
        for n in range(len(y) - 360, len(y) + 1, 90):
            if model is None:
                pred = np.resize(y[n - 7 : n], 90)
            elif model == "prophet":
                m = Prophet(uncertainty_samples=0).fit(
                    pd.DataFrame(dict(ds=dates[:n], y=y[:n]))
                )
                pred = m.predict(pd.DataFrame(dict(ds=dates[n : n + 90])))[
                    "yhat"
                ].values
            else:
                z = StandardScaler().fit(x[:n]).transform(x)
                pred = model.fit(z[:n], y[:n]).predict(z[n : n + 90])
            preds.append(np.maximum(0, pred).round().astype(int))
        error = np.array(preds[:-1]) - y[-360:].reshape(4, 90)
        scores = {}
        for h in (7, 14, 30, 60, 90):
            e = error[:, :h].flatten()
            a = y[-360:].reshape(4, 90)[:, :h].flatten()
            scores[h] = [
                abs(e).mean(),
                np.sqrt((e**2).mean()),
                r2_score(a, a + e),
                100 * np.mean(abs(e) / a),
                100 * abs(e).sum() / a.sum(),
                100 * e.sum() / a.sum(),
            ]
        widths = np.quantile(abs(error[:3]).flatten(), [0.8, 0.95])
        imp = getattr(model, "feature_importances_", None)
        output[name] = dict(
            scores=scores,
            forecast=preds[-1].tolist(),
            error=error.flatten().tolist(),
            width=widths.tolist(),
            coverage=[100 * np.mean(abs(error[3]) <= w) for w in widths],
            seconds=time.perf_counter() - start,
            importance=dict(zip(features, imp.tolist())) if imp is not None else {},
        )
    results[label] = output
json.dump(results, open("public/models.json", "w"), allow_nan=False)
