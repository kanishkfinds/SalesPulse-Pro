import React, { useState, useMemo, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { registerMap } from "echarts";
import {
  Activity,
  LayoutDashboard,
  ChartNoAxesCombined,
  ChartSpline,
  Package,
  Users,
  MapPin,
  SlidersHorizontal,
  BrainCircuit,
  Settings,
  PanelLeft,
  ChevronRight,
  Search,
  Bell,
  Moon,
  Sun,
  CalendarDays,
  ChevronDown,
  Download,
  IndianRupee,
  ShoppingBag,
  Wallet,
  ShoppingCart,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  TrendingUp,
  TriangleAlert,
  Target,
  X,
  CircleHelp,
  ArrowRight,
  Database,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import {
  date,
  day,
  metrics,
  sum,
  short,
  money,
  pct,
  analyze,
  bucket,
} from "./data";
import { Chart, Panel, lines, palette, Table, download } from "./ui";
import { Forecast } from "./Forecast";
import { Detail } from "./Analytics";
import Simulator from "./Simulator";
const names = [
  "Overview",
  "Sales Analytics",
  "Forecasting",
  "Products",
  "Customers",
  "Regions",
  "Simulator",
  "ML Models",
];
const icons = [
  LayoutDashboard,
  ChartNoAxesCombined,
  ChartSpline,
  Package,
  Users,
  MapPin,
  SlidersHorizontal,
  BrainCircuit,
];
const labels = [
  "Total revenue",
  "Gross profit",
  "Total orders",
  "Avg. order value",
];
function App({ data, models }) {
  const [page, G] = useState(0),
    [modal, B] = useState(""),
    [dark, D] = useState(localStorage.theme === "dark"),
    [closed, L] = useState(innerWidth < 900),
    [days, H] = useState(30),
    [cat, C] = useState(""),
    [city, Y] = useState(""),
    [channel, K] = useState(""),
    [query, Q] = useState(""),
    [metric, M] = useState(0),
    [weekly, W] = useState(false);
  const open = (x) => {
    B(x);
    Q("");
  };
  function go(i) {
    G(i);
    open("");
    if (innerWidth < 900) L(true);
    scrollTo(0, 0);
  }
  useEffect(() => {
    localStorage.theme = dark ? "dark" : "light";
    document.body.classList.toggle("dark", dark);
  }, [dark]);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") B("");
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        open("Search");
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    const mq = matchMedia("(max-width:899px)");
    const change = () => L(mq.matches);
    mq.addEventListener("change", change);
    return () => mq.removeEventListener("change", change);
  }, []);
  const view = useMemo(
    () => analyze(data, days, cat, city, channel),
    [days, cat, city, channel],
  );
  const { now, before, series, categories, products } = view;
  const national = page === 7;
  const base = metrics(now),
    prev = metrics(before);
  const reset = () => {
    C("");
    Y("");
    K("");
    H(30);
  };
  const daily = series.slice(days);
  const mean = base[0] / days,
    sd = Math.sqrt(daily.reduce((s, a) => s + (a[0] - mean) ** 2, 0) / days);
  const unusual = daily.filter((a) => Math.abs(a[0] - mean) > 2 * sd);
  const risk = products.filter(
    (p) => p[8] === "Critical" || p[8] === "Reorder",
  );
  const forecast = getForecast();
  const insights = [
    [
      TrendingUp,
      "Revenue trend",
      pct((base[0] / prev[0] - 1) * 100) +
        " change against the previous " +
        days +
        " days.",
      1,
    ],
    [
      TriangleAlert,
      "Inventory watch",
      risk.length +
        (risk.length === 1 ? " product has" : " products have") +
        " less than 21 days of stock.",
      3,
    ],
    [
      Target,
      "Target progress",
      pct((100 * base[0]) / (prev[0] * 1.05)) + " of the revenue goal reached.",
      1,
    ],
    [
      Activity,
      "Unusual sales",
      unusual.length +
        " days outside two standard deviations of average revenue.",
      1,
    ],
    [
      ChartSpline,
      "30-day forecast",
      short(
        (forecast * base[0]) /
          sum(data.rows.filter((r) => r[0] >= 1096 - days)),
      ) + " expected revenue at the current sales share.",
      2,
    ],
  ];
  function getForecast() {
    return Object.values<any>(models.Revenue)
      .sort((a, b) => a.scores[30][4] - b.scores[30][4])[0]
      .forecast.slice(0, 30)
      .reduce((a, b) => a + b);
  }
  const exports = () => [
    [
      "Date",
      "Product",
      "Category",
      "Store",
      "City",
      "Customer",
      "Units",
      "Revenue",
      "Cost",
      "Discount %",
      "Channel",
    ],
    ...now.map((r) => [
      date(r[0]),
      data.catalog[r[1]][0],
      data.cats[data.catalog[r[1]][1]],
      101 + r[2],
      data.cities[r[2] % 20],
      r[3],
      ...r.slice(4, 8),
      r[8] ? "Online" : "Offline",
    ]),
  ];
  const cards = (
    <div className="stats">
      {labels.map((label, i) => {
        const Icon = [IndianRupee, Wallet, ShoppingBag, ShoppingCart][i],
          color = palette[[0, 1, 3, 2][i]],
          delta = 100 * (base[i] / prev[i] - 1),
          Arrow = delta < 0 ? ArrowDownRight : ArrowUpRight;
        return (
          <section
            key={label}
            className="kpi"
            title={label + " · " + (i === 2 ? base[i] : money(base[i]))}
          >
            <div className="row">
              <b style={{ background: color + "19", color }}>
                <Icon />
              </b>
              {label}
            </div>
            <strong>
              {i === 2 ? base[i].toLocaleString("en-IN") : short(base[i])}
            </strong>
            <div className="comparison">
              <span className={delta < 0 ? "negative" : ""}>
                <Arrow size={14} />
                {pct(Math.abs(delta))}
              </span>{" "}
              vs prev. period
            </div>
            <div className="spark">
              <Chart
                height={47}
                options={{
                  grid: { top: 3, left: 1, right: 1, bottom: 0 },
                  xAxis: { show: false, type: "category", boundaryGap: false },
                  yAxis: { show: false, scale: true },
                  series: lines(
                    [],
                    [[label, daily.slice(-16).map((a) => a[i]), color]],
                  ).series.map((s) => ({ ...s, lineStyle: { width: 2 } })),
                }}
              />
            </div>
          </section>
        );
      })}
    </div>
  );
  const group = (a) => bucket(a, metric, weekly);
  const trend = (
    <Panel
      title={
        <select
          className="plain"
          aria-label="Trend metric"
          value={metric}
          onChange={(e) => M(+e.target.value)}
        >
          {[
            "Revenue trend",
            "Gross profit trend",
            "Order trend",
            "Order value trend",
          ].map((k, i) => (
            <option key={k} value={i}>
              {k}
            </option>
          ))}
        </select>
      }
      tools={
        <select
          aria-label="Frequency"
          value={+weekly}
          onChange={(e) => W(!!+e.target.value)}
        >
          <option value="0">Daily</option>
          <option value="1">Weekly</option>
        </select>
      }
    >
      <div className="legend">
        <i />
        Current period <i />
        Previous period
      </div>
      <Chart
        options={lines(
          group(daily).map((_, i) => day(1096 - days + i * (weekly ? 7 : 1))),
          [
            ["Current period", group(daily)],
            ["Previous period", group(series.slice(0, days)), "#a8b3ce", true],
          ],
          metric !== 2,
        )}
      />
    </Panel>
  );
  const distribution =
    categories.length > 5
      ? [
          ...categories.slice(0, 4),
          {
            name: "Others",
            value: categories.slice(4).reduce((s, a) => s + a.value, 0),
          },
        ]
      : categories;
  const donut = (
    <Panel title="Sales by category">
      <div className="ring">
        <Chart
          height={176}
          click={(e) =>
            e.name === "Others" ? open("Filters") : C(cat ? "" : e.name)
          }
          options={{
            tooltip: { trigger: "item", confine: true, valueFormatter: money },
            series: [
              {
                type: "pie",
                radius: ["71%", "94%"],
                padAngle: 2,
                label: { show: false },
                data: distribution,
              },
            ],
          }}
        />
        <div>
          <small>Revenue</small>
          <strong>{short(base[0])}</strong>
        </div>
      </div>
      {distribution.map(({ name, value }, i) => (
        <button
          className="category"
          key={name}
          onClick={() =>
            name === "Others" ? open("Filters") : C(cat ? "" : name)
          }
        >
          <em style={{ background: palette[i] }} />
          {name}
          <span className="grow" />
          {pct((100 * value) / base[0])}
        </button>
      ))}
    </Panel>
  );
  const notes = (
    <div>
      {insights.map(([Icon, k, v, p]: any) => (
        <button className="note" key={k} onClick={() => go(p)}>
          <b>
            <Icon />
          </b>
          <div>
            {k}
            <small>{v}</small>
          </div>
          <ChevronRight />
        </button>
      ))}
    </div>
  );
  return (
    <div className={closed ? "app closed" : "app"}>
      {!closed && (
        <>
          <div className="shade mobile" onClick={() => L(true)} />
          <aside>
            <div className="brand">
              <b>
                <Activity strokeWidth={2.6} />
              </b>
              SalesPulse <span>PRO</span>
            </div>
            <nav>
              {names.map((name, i) => {
                const Icon = icons[i];
                return (
                  <React.Fragment key={name}>
                    {[0, 2, 6].includes(i) && (
                      <h4>
                        {i === 0
                          ? "Workspace"
                          : i === 2
                            ? "Intelligence"
                            : "Tools"}
                      </h4>
                    )}
                    <button
                      className={page === i ? "active" : ""}
                      onClick={() => go(i)}
                    >
                      <Icon />
                      {name}
                    </button>
                  </React.Fragment>
                );
              })}
            </nav>
            <div className="grow" />
            <button onClick={() => open("Settings")}>
              <Settings />
              Settings
            </button>
            <button onClick={() => open("Metric guide")}>
              <CircleHelp />
              Help & guide
            </button>
            <div className="profile">
              <b>KF</b>
              <div>
                Kanishk<small>Workspace admin</small>
              </div>
            </div>
          </aside>
        </>
      )}
      <main>
        <header>
          <button
            className="icon"
            aria-label="Toggle sidebar"
            onClick={() => L(!closed)}
          >
            <PanelLeft />
          </button>
          <span className="crumb">
            Workspace <ChevronRight size={15} />
          </span>
          {names[page]}
          <div className="grow" />
          <button className="search" onClick={() => open("Search")}>
            <Search />
            <span>Search...</span>
            <kbd>⌘ K</kbd>
          </button>
          <button
            className="icon"
            aria-label="Toggle theme"
            onClick={() => D(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            className="icon bell"
            aria-label="Notifications"
            onClick={() => open("Insights")}
          >
            <Bell />
          </button>
        </header>
        <article>
          <div className="title">
            <div>
              <h1>{page === 0 ? "Executive overview" : names[page]}</h1>
              <small className="status">
                <i />
                Synthetic data · Updated 17 Dec 2026
              </small>
            </div>
            {!national && (
              <div className="row actions">
                <button onClick={() => open("Date range")}>
                  <CalendarDays />
                  Last {days} days
                  <ChevronDown />
                </button>
                <button onClick={() => open("Filters")}>
                  <SlidersHorizontal />
                  Filters{[cat, city, channel].filter(Boolean).length || ""}
                </button>
                <button
                  className="primary"
                  onClick={() => open("Export report")}
                >
                  <Download />
                  Export
                </button>
              </div>
            )}
          </div>
          {!national && (cat || city || channel) && (
            <div className="row wrap">
              {[cat, city, channel].filter(Boolean).join(" / ")}
              <button onClick={reset}>Reset filters</button>
            </div>
          )}
          {national || page === 2 ? (
            <Forecast
              data={data}
              cat={cat}
              city={city}
              channel={channel}
              days={days}
              models={models}
              performance={page === 7}
            />
          ) : !now.length ? (
            <section>
              No matching sales. <button onClick={reset}>Reset filters</button>
            </section>
          ) : (
            <>
              {page < 2 && cards}
              {page === 0 ? (
                <>
                  <div className="split">
                    {trend}
                    {donut}
                  </div>
                  <div className="split">
                    <Panel
                      title="Top products"
                      tools={
                        <button className="link" onClick={() => go(3)}>
                          View all <ArrowRight />
                        </button>
                      }
                    >
                      <Table
                        compact
                        headers={[
                          "Product",
                          "Category",
                          "Units",
                          "Revenue",
                          "Profit",
                        ]}
                        rows={products.slice(0, 5)}
                      />
                    </Panel>
                    <Panel
                      title={
                        <>
                          <Sparkles color={palette[0]} /> Smart insights
                        </>
                      }
                    >
                      {notes}
                    </Panel>
                  </div>
                </>
              ) : page === 6 ? (
                <Simulator now={now} />
              ) : (
                <>
                  {page === 1 && trend}
                  <Detail
                    key={page}
                    page={page}
                    view={view}
                    data={data}
                    days={days}
                    onCity={Y}
                    forecast={
                      (forecast * base[0]) /
                      sum(data.rows.filter((r) => r[0] >= 1096 - days))
                    }
                  />
                </>
              )}
            </>
          )}
        </article>
      </main>
      {modal && (
        <div className="shade" onClick={() => open("")}>
          <section
            className="dialog"
            role="dialog"
            aria-label={modal}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="heading">
              <h2>{modal}</h2>
              <button
                className="icon"
                aria-label="Close"
                onClick={() => open("")}
              >
                <X />
              </button>
            </div>
            {modal === "Date range" &&
              [7, 14, 30, 60, 90, 180, 365].map((n) => (
                <button
                  key={n}
                  className={days === n ? "active" : ""}
                  onClick={() => {
                    H(n);
                    open("");
                  }}
                >
                  Last {n} days <span className="grow" />
                  {date(1096 - n)} – 2026-12-17
                </button>
              ))}
            {modal === "Filters" && (
              <>
                {[
                  ["Category", cat, C, data.cats],
                  ["City", city, Y, data.cities],
                  ["Channel", channel, K, ["Online", "Offline"]],
                ].map(([k, v, f, opts]: any) => (
                  <label key={k}>
                    {k}
                    <select value={v} onChange={(e) => f(e.target.value)}>
                      <option value="">All</option>
                      {opts.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                ))}
                <button onClick={reset}>Reset</button>
                <button className="primary" onClick={() => open("")}>
                  Done
                </button>
              </>
            )}
            {modal === "Insights" && notes}
            {modal === "Search" && (
              <>
                <input
                  autoFocus
                  aria-label="Search"
                  placeholder="Find pages, categories or cities"
                  value={query}
                  onChange={(e) => Q(e.target.value)}
                />
                {[...names, ...data.cats, ...data.cities]
                  .filter((k) => k.toLowerCase().includes(query.toLowerCase()))
                  .map((k) => (
                    <button
                      key={k}
                      onClick={() => {
                        if (names.includes(k)) go(names.indexOf(k));
                        else {
                          data.cats.includes(k) ? C(k) : Y(k);
                          go(0);
                        }
                      }}
                    >
                      {k}
                    </button>
                  ))}
              </>
            )}
            {modal === "Export report" && (
              <>
                <p>
                  {now.length.toLocaleString()} filtered orders ·{" "}
                  {date(1096 - days)} – 2026-12-17
                </p>
                <button onClick={() => download(exports())}>
                  Orders · CSV
                </button>
                <button onClick={() => download(exports(), true)}>
                  Orders · Excel
                </button>
                <button
                  onClick={() => {
                    open("");
                    setTimeout(() => print(), 250);
                  }}
                >
                  Current view · Print / Save PDF
                </button>
              </>
            )}
            {modal === "Settings" && (
              <>
                <button onClick={() => D(!dark)}>
                  Use {dark ? "light" : "dark"} mode
                </button>
                <button onClick={reset}>Reset date and filters</button>
                <button onClick={() => open("Metric guide")}>
                  Metric definitions
                </button>
              </>
            )}
            {modal === "Metric guide" && (
              <>
                <p>
                  Revenue is sales after discounts. Gross profit subtracts
                  product costs. Average order value divides revenue by orders.
                  Targets are 5% above the prior equal period.
                </p>
                <p>
                  Inventory turnover uses units sold divided by closing stock.
                  ABC classes separate products at 80% and 95% cumulative
                  revenue. Reorder quantities restore 30 days of cover.
                </p>
                <p>
                  WAPE divides absolute forecast errors by total actual sales.
                  Positive bias means overprediction. All figures are
                  illustrative.
                </p>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
Promise.all(
  ["data", "models", "india"].map(
    (k) =>
      (window as any).salesPulseData?.[
        ["data", "models", "india"].indexOf(k)
      ] ?? fetch("./" + k + ".json").then((r) => r.json()),
  ),
)
  .then(([data, models, map]) => {
    registerMap("India", map);
    root.render(<App data={data} models={models} />);
  })
  .catch(() =>
    root.render(
      <p>
        Could not load retail data.{" "}
        <button onClick={() => location.reload()}>Retry</button>
      </p>,
    ),
  );
