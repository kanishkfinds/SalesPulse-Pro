import { useState } from "react";
import { Chart, Panel, Table, Stats, lines, download } from "./ui";
import { date, day, short, pct, sum } from "./data";
export function Forecast({
  models,
  performance,
  data,
  cat,
  city,
  channel,
  days,
}) {
  const [target, T] = useState("Revenue"),
    [h, H] = useState(30),
    [model, M] = useState("Auto"),
    [confidence, C] = useState(0);
  const group = models[target],
    rank = Object.keys(group).sort(
      (a, b) => group[a].scores[h][4] - group[b].scores[h][4],
    );
  const [store, S] = useState("");
  const col = target === "Revenue" ? 5 : 4,
    history = data.rows.filter((r) => r[0] >= 1096 - days),
    ratio = performance
      ? 1
      : sum(
          history.filter(
            (r) =>
              (!store || r[2] === +store) &&
              (!cat || data.cats[data.catalog[r[1]][1]] === cat) &&
              (!city || data.cities[r[2] % 20] === city) &&
              (!channel || r[8] === +(channel === "Online")),
          ),
          col,
        ) / sum(history, col);
  const name = model === "Auto" ? rank[0] : model,
    m = group[name],
    w = m.width[confidence] * ratio,
    values: number[] = m.forecast.slice(0, h).map((v) => Math.round(v * ratio));
  const fmt = (v) =>
    target === "Revenue" ? short(v) : Math.round(v).toLocaleString();
  const rows = values.map((v, i) => [
    date(1096 + i),
    v,
    Math.max(0, Math.round(v - w)),
    Math.round(v + w),
  ]);
  const headers = ["Date", target, "Low", "High"];
  const historyByDay = Object.groupBy<number, number[]>(
    history.filter(
      (r) =>
        (!store || r[2] === +store) &&
        (!cat || data.cats[data.catalog[r[1]][1]] === cat) &&
        (!city || data.cities[r[2] % 20] === city) &&
        (!channel || r[8] === +(channel === "Online")),
    ),
    (r) => r[0],
  );
  const actual = Array.from({ length: Math.min(days, 30) }, (_, i) =>
    sum(historyByDay[1096 - Math.min(days, 30) + i] || [], col),
  );
  const gap = actual.map(() => null);
  const importance = Object.entries<number>(m.importance).sort(
    (a, b) => b[1] - a[1],
  );
  return (
    <>
      <section>
        <div className="row wrap">
          <select
            aria-label="Target"
            value={target}
            onChange={(e) => T(e.target.value)}
          >
            <option>Revenue</option>
            <option>Units</option>
          </select>
          <select
            aria-label="Horizon"
            value={h}
            onChange={(e) => H(+e.target.value)}
          >
            {[7, 14, 30, 60, 90].map((v) => (
              <option key={v} value={v}>
                {v} days
              </option>
            ))}
          </select>
          <select
            aria-label="Model"
            value={model}
            onChange={(e) => M(e.target.value)}
          >
            {["Auto", ...rank].map((x) => (
              <option key={x} value={x}>
                {x === "Auto" ? "Auto · " + rank[0] : x}
              </option>
            ))}
          </select>
          <select
            aria-label="Interval"
            value={confidence}
            onChange={(e) => C(+e.target.value)}
          >
            <option value="0">80% interval</option>
            <option value="1">95% interval</option>
          </select>
          {!performance && (
            <select
              aria-label="Store"
              value={store}
              onChange={(e) => S(e.target.value)}
            >
              <option value="">All stores</option>
              {Array.from({ length: 30 }, (_, i) => (
                <option key={i} value={i}>
                  S{101 + i} · {data.cities[i % 20]}
                </option>
              ))}
            </select>
          )}
        </div>
        <p>
          National forecast from 18 Dec 2026. Auto selects the lowest WAPE
          across four rolling backtests. Filtered estimates scale the national
          forecast and interval by the last {days} days’ share (
          {pct(100 * ratio)}). Accuracy scores are national.
        </p>
      </section>
      {!ratio ? (
        <section>No sales in this selection. Change store or filters.</section>
      ) : performance ? (
        <>
          <Panel title="Model leaderboard">
            <Table
              headers={[
                "Model",
                "MAE",
                "RMSE",
                "R²",
                "MAPE %",
                "WAPE %",
                "Bias %",
                "Coverage %",
                "Time (s)",
              ]}
              rows={rank.map((k) => [
                k,
                ...[
                  ...group[k].scores[h],
                  group[k].coverage[confidence],
                  group[k].seconds,
                ].map((n) => +n.toFixed(3)),
              ])}
            />
            <p>
              Coverage uses the final 90-day holdout. Time includes all five
              fits and predictions.
            </p>
          </Panel>
          <Panel title={name + " · prediction minus actual"}>
            <Chart
              options={lines(
                m.error.map((_, i) => day(736 + i)),
                [["Residual", m.error]],
                target === "Revenue",
              )}
            />
            <p>
              {importance.length
                ? "Feature importance · " +
                  importance
                    .slice(0, 5)
                    .map(([k, v]) => k + " " + pct(v * 100))
                    .join(" · ")
                : "Select a tree model for feature importance."}
            </p>
          </Panel>
        </>
      ) : (
        <>
          <Stats
            items={[
              [target + " forecast", fmt(values.reduce((s, v) => s + v, 0))],
              ["Peak day", day(1096 + values.indexOf(Math.max(...values)))],
              ["Lowest day", day(1096 + values.indexOf(Math.min(...values)))],
              ["Backtest WAPE", pct(m.scores[h][4])],
            ]}
          />
          <Panel title="Actual vs. forecast">
            <Chart
              options={lines(
                Array.from({ length: actual.length + h }, (_, i) =>
                  day(1096 - actual.length + i),
                ),
                [
                  ["Actual", actual],
                  [
                    "Forecast",
                    [...gap.slice(1), actual.at(-1), ...values],
                    "#20bba7",
                    true,
                  ],
                ],
                target === "Revenue",
              )}
            />
            <p>
              Purple shows historical sales, dashed teal shows projected sales.
            </p>
          </Panel>
          <Panel title={name + " · " + target}>
            <Chart
              options={lines(
                rows.map((r) => day(1096 + rows.indexOf(r))),
                [1, 2, 3].map((j, i) => [
                  headers[j],
                  rows.map((r) => r[j]),
                  i ? "#21baa7" : "#6954ef",
                  !!i,
                ]),
                target === "Revenue",
              )}
            />
            <p>
              Dashed bounds use absolute errors from three historical windows.
              Daily intervals are estimates and do not guarantee future
              coverage.
            </p>
          </Panel>
          <Panel
            title="Daily forecast"
            tools={
              <button onClick={() => download([headers, ...rows])}>
                Download CSV
              </button>
            }
          >
            <Table headers={headers} rows={rows} />
          </Panel>
        </>
      )}
    </>
  );
}
