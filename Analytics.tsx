import { Panel, Table, Chart, Stats, lines } from "./ui";
import { sum, metrics, day, date, short, pct } from "./data";
const states = [
  "Maharashtra",
  "Delhi",
  "Karnataka",
  "Telangana",
  "Tamil Nadu",
  "West Bengal",
  "Maharashtra",
  "Rajasthan",
  "Gujarat",
  "Uttar Pradesh",
  "Gujarat",
  "Madhya Pradesh",
  "Kerala",
  "Bihar",
  "Maharashtra",
  "Madhya Pradesh",
  "Chandigarh",
  "Karnataka",
  "Uttar Pradesh",
  "Gujarat",
];
const coords = [
  [72.88, 19.08],
  [77.21, 28.61],
  [77.59, 12.97],
  [78.49, 17.39],
  [80.27, 13.08],
  [88.36, 22.57],
  [73.86, 18.52],
  [75.79, 26.91],
  [72.57, 23.02],
  [80.95, 26.85],
  [72.83, 21.17],
  [75.86, 22.72],
  [76.27, 9.93],
  [85.14, 25.59],
  [79.09, 21.15],
  [77.41, 23.26],
  [76.78, 30.73],
  [76.64, 12.3],
  [78, 27.18],
  [73.18, 22.31],
];
export function Detail({ page, view, data, days, onCity, forecast }) {
  const { all, now, before, products } = view;
  const { cities } = data;
  const revenue = sum(now);
  const share = (a) => Math.round((sum(a) / revenue) * forecast);
  if (page === 3)
    return (
      <Panel title="Inventory & product performance">
        <p>
          Stock is a national snapshot. Cover, 30-day reorder quantities and
          turnover use selected demand. Projected revenue allocates the national
          30-day forecast by sales share.
        </p>
        <Table
          headers={[
            "Product",
            "Category",
            "Units",
            "Revenue",
            "Profit",
            "Stock",
            "Days left",
            "Reorder qty",
            "Status",
            "ABC",
            "Cumulative",
            "Turnover",
            "Revenue estimate",
          ]}
          rows={products.map((p) => [
            ...p,
            Math.round((p[3] / revenue) * forecast),
          ])}
        />
      </Panel>
    );
  if (page === 4) {
    const groups = Object.groupBy<number, number[]>(all, (r) => r[3]);
    const customers = Object.entries(groups).map(([id, a]) => {
      const age = 1095 - a.at(-1)[0],
        spend = sum(a),
        n = a.length;
      return [
        "C" + id,
        age,
        n,
        spend,
        age > 180
          ? "Inactive"
          : age > 90
            ? "At risk"
            : n === 1
              ? "New"
              : n >= 12 && spend >= 40000
                ? "Champions"
                : "Loyal",
        Math.round((spend / 3) * 2),
        date(a[0][0]).slice(0, 7),
      ];
    });
    const active = customers.filter((c) => +c[1] < days);
    const cohorts = Object.entries(
      Object.groupBy(customers, (c) => String(c[6])),
    ).reverse();
    return (
      <>
        <Stats
          items={[
            ["Active customers", active.length],
            [
              "New customers",
              Object.values(groups).filter((a) => a[0][0] >= 1096 - days)
                .length,
            ],
            [
              "Repeat buyers",
              pct(
                (active.filter((c) => +c[2] > 1).length * 100) / active.length,
              ),
            ],
            ["Orders per buyer", (now.length / active.length).toFixed(2)],
          ]}
        />
        <Panel title="Customer segments">
          <p>
            Recency, orders and spend use all matching history. Value assumes
            two more years at the historical annual spend rate.
          </p>
          <Table
            headers={[
              "Customer",
              "Days since order",
              "Orders",
              "Spend",
              "Segment",
              "Value estimate",
              "Cohort",
            ]}
            rows={customers}
          />
        </Panel>
        <Panel title="Retention by first purchase month">
          <Table
            headers={[
              "Cohort",
              "Customers",
              "Active in period",
              "Active share",
            ]}
            rows={cohorts.map(([k, a]) => [
              k,
              a.length,
              a.filter((c) => +c[1] < days).length,
              pct((100 * a.filter((c) => +c[1] < days).length) / a.length),
            ])}
          />
        </Panel>
      </>
    );
  }
  if (page === 5) {
    const byCity = cities
      .map((name, i) => ({
        name,
        value: [...coords[i], sum(now.filter((r) => r[2] % 20 === i))],
      }))
      .filter((x) => x.value[2]);
    return (
      <>
        <Panel title="Revenue by city">
          <Chart
            height={420}
            click={(x) =>
              byCity.some((y) => y.name === x.name) && onCity(x.name)
            }
            options={{
              geo: {
                map: "India",
                roam: true,
                itemStyle: { areaColor: "#e5e2fd", borderColor: "#a59aee" },
              },
              tooltip: {
                formatter: (x) =>
                  x.value ? x.name + " · " + short(x.value[2]) : "",
              },
              series: [
                {
                  type: "scatter",
                  coordinateSystem: "geo",
                  data: byCity,
                  symbolSize: (v) => 9 + 35 * Math.sqrt(v[2] / revenue),
                },
              ],
            }}
          />
        </Panel>
        <Panel title="Regional performance">
          <Table
            headers={[
              "State / UT",
              "City",
              "Revenue",
              "Profit",
              "Growth",
              "Top category",
              "Revenue estimate",
            ]}
            rows={byCity.map(({ name }) => {
              const i = cities.indexOf(name),
                a = now.filter((r) => r[2] % 20 === i),
                prev = sum(before.filter((r) => r[2] % 20 === i));
              const category = data.cats
                .map((c, j) => [
                  c,
                  sum(a.filter((r) => data.catalog[r[1]][1] === j)),
                ])
                .sort((a, b) => b[1] - a[1])[0][0];
              return [
                states[i],
                name,
                sum(a),
                sum(a, 10),
                pct(100 * (sum(a) / prev - 1)),
                category,
                share(a),
              ];
            })}
          />
          <p>
            Estimates allocate the national 30-day forecast by historical sales
            share. Map boundaries are illustrative.
          </p>
        </Panel>
        <Panel title="Store leaderboard">
          <Table
            headers={[
              "Store",
              "City",
              "Revenue",
              "Profit",
              "Growth",
              "Target",
              "Revenue estimate",
            ]}
            rows={Array.from({ length: 30 }, (_, i) => {
              const a = now.filter((r) => r[2] === i),
                b = sum(before.filter((r) => r[2] === i));
              return [
                "S" + (101 + i),
                cities[i % 20],
                sum(a),
                sum(a, 10),
                pct(100 * (sum(a) / b - 1)),
                b * 1.05,
                share(a),
              ];
            })
              .filter((a) => +a[2])
              .sort((a, b) => +b[2] - +a[2])}
          />
        </Panel>
      </>
    );
  }
  const prior = sum(before);
  let level = prior;
  const moves = data.cats
    .map((label, i) => {
      const match = (r) => data.catalog[r[1]][1] === i;
      const delta = sum(now.filter(match)) - sum(before.filter(match));
      level += delta;
      return [label, Math.min(level, level - delta), delta];
    })
    .filter((x) => x[2]);
  const bars = [["Prior", 0, prior], ...moves, ["Current", 0, revenue]];
  const year = sum(all.filter((r) => r[0] < 731 && r[0] >= 731 - days));
  const periods = (key) =>
    Object.entries(Object.groupBy<string, number[]>(now, key))
      .map(([k, a]) => [
        k,
        a.length,
        sum(a),
        sum(a, 10),
        pct((sum(a, 10) * 100) / sum(a)),
        sum(a, 4),
      ])
      .reverse();
  const labels = ["Period", "Orders", "Revenue", "Profit", "Margin", "Units"];
  const heat = Array.from({ length: 7 }, (_, i) =>
    Array.from({ length: 12 }, (_, j) =>
      sum(
        now.filter((r) => r[0] % 7 === i && +date(r[0]).slice(5, 7) === j + 1),
      ),
    ),
  );
  return (
    <>
      <Stats
        items={[
          ["Units sold", sum(now, 4)],
          ["Year over year", pct(100 * (revenue / year - 1))],
          ["Gross margin", pct((100 * sum(now, 10)) / revenue)],
          ["Target reached", pct((100 * revenue) / (sum(before) * 1.05))],
        ]}
      />
      <Panel title="Revenue change by category">
        <Chart
          options={{
            grid: { left: 65, right: 10, bottom: 80 },
            tooltip: {
              formatter: (x) => x.name + " · " + short(bars[x.dataIndex][2]),
            },
            xAxis: {
              type: "category",
              axisLabel: { rotate: 42, interval: 0 },
              data: bars.map((b) => b[0]),
            },
            yAxis: { type: "value", axisLabel: { formatter: short } },
            series: [
              {
                type: "bar",
                stack: "change",
                silent: true,
                itemStyle: { color: "transparent" },
                data: bars.map((b) => b[1]),
              },
              {
                type: "bar",
                stack: "change",
                data: bars.map((b, i) => ({
                  value: Math.abs(b[2]),
                  itemStyle: {
                    color:
                      i === 0 || i === bars.length - 1
                        ? "#6954ef"
                        : b[2] < 0
                          ? "#e05c78"
                          : "#20bba7",
                  },
                })),
              },
            ],
          }}
        />
      </Panel>
      <Panel title="Revenue heatmap">
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Day</th>
                {"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec"
                  .split(" ")
                  .map((x) => (
                    <th key={x}>{x}</th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {heat.map((a, i) => (
                <tr key={i}>
                  <td>{"Mon Tue Wed Thu Fri Sat Sun".split(" ")[i]}</td>
                  {a.map((v, j) => (
                    <td
                      key={j}
                      style={{
                        background:
                          "rgba(105,84,239," +
                          (v / Math.max(...heat.flat())) * 0.65 +
                          ")",
                      }}
                    >
                      {v ? short(v) : "–"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {Object.entries({
        "Weekly results · starting": (r) => date(r[0] - (r[0] % 7)),
        "Monthly results": (r) => date(r[0]).slice(0, 7),
        "Quarterly results": (r) =>
          date(r[0]).slice(0, 4) +
          " Q" +
          Math.ceil(+date(r[0]).slice(5, 7) / 3),
        "Festival and weekday mix": (r) =>
          (r[9] ? "Holiday" : "Regular") +
          (r[0] % 7 > 4 ? " weekend" : " weekday"),
        "Discount performance": (r) => r[7] + "%",
      }).map(([k, f]) => (
        <Panel key={k} title={k}>
          <Table headers={labels} rows={periods(f)} />
        </Panel>
      ))}
    </>
  );
}
