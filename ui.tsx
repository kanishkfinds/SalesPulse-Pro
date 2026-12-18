import { useState, useRef, useEffect } from "react";
import { ArrowUpDown, Maximize2, X, Search } from "lucide-react";
import * as ec from "echarts";
import { money } from "./data";
export const palette = [
  "#6954ef",
  "#20bba7",
  "#ffb648",
  "#5093fa",
  "#ed809e",
  "#9365bf",
  "#a1b44a",
  "#98a6c1",
];
export function Chart({ options, height = 270, click = undefined as any }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chart = ec.init(ref.current, undefined, {
      width: ref.current.clientWidth || 100,
      height,
    });
    chart.setOption({
      color: palette,
      animation: false,
      textStyle: { fontFamily: "Inter Variable", color: "#8891a5" },
      ...options,
    });
    if (click) chart.on("click", click);
    const ro = new ResizeObserver(() => {
      if (ref.current?.clientWidth)
        chart.resize({
          width: ref.current.clientWidth,
          height: ref.current.clientHeight,
        });
    });
    ro.observe(ref.current);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [options, click]);
  return <div ref={ref} style={{ height, width: "100%" }} />;
}
export function lines(labels, sets, currency = true) {
  return {
    tooltip: {
      trigger: "axis",
      confine: true,
      valueFormatter: (v) =>
        v == null ? "" : currency ? money(v) : Math.round(v).toLocaleString(),
    },
    grid: { left: 4, right: 20, top: 18, bottom: 3, containLabel: true },
    xAxis: {
      type: "category",
      data: labels,
      boundaryGap: false,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        margin: 15,
        hideOverlap: true,
        interval: Math.max(0, Math.ceil(labels.length / 8) - 1),
      },
    },
    yAxis: {
      type: "value",
      splitNumber: 5,
      axisLabel: {
        formatter: (v) =>
          currency
            ? (v < 0 ? "−" : "") +
              "₹" +
              (Math.abs(v) >= 1e5
                ? +(Math.abs(v) / 1e5).toFixed(1) + "L"
                : Math.abs(v) >= 1000
                  ? +(Math.abs(v) / 1000).toFixed(1) + "K"
                  : Math.abs(v))
            : v,
      },
      splitLine: { lineStyle: { color: "#929bb42f", type: "dashed" } },
    },
    series: sets.map(([name, data, color = palette[0], dash = false], i) => ({
      name,
      data,
      type: "line",
      smooth: 0.3,
      showSymbol: false,
      color,
      lineStyle: { width: i ? 2 : 3, type: dash ? "dashed" : "solid" },
      areaStyle: i
        ? undefined
        : {
            color: new ec.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: color + "50" },
              { offset: 1, color: color + "02" },
            ]),
          },
    })),
  };
}
export function Panel({ title, tools = null as any, children }) {
  const [big, set] = useState(false);
  return (
    <section
      className={big ? "big" : ""}
      onKeyDown={(e) => e.key === "Escape" && set(false)}
    >
      <div className="heading">
        <h2>{title}</h2>
        {tools}
        <button
          className="icon expand"
          aria-label={
            big
              ? "Minimize"
              : "Expand " + (typeof title === "string" ? title : "panel")
          }
          onClick={() => set(!big)}
        >
          {big ? <X /> : <Maximize2 />}
        </button>
      </div>
      {children}
    </section>
  );
}
export function Table({ headers, rows, compact = false }) {
  const [q, set] = useState(""),
    [sort, S] = useState(0),
    [page, P] = useState(0);
  let data = rows.filter((r) =>
    r.join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  if (sort) {
    let i = Math.abs(sort) - 1;
    data.sort(
      (a, b) =>
        Math.sign(sort) *
        (typeof a[i] === "number"
          ? a[i] - b[i]
          : String(a[i]).localeCompare(b[i], "en", { numeric: true })),
    );
  }
  const start = page * 12 < data.length ? page * 12 : 0;
  return (
    <>
      {!compact && (
        <label className="input">
          <Search />
          <input
            aria-label="Search table"
            placeholder="Search records"
            value={q}
            onChange={(e) => {
              set(e.target.value);
              P(0);
            }}
          />
        </label>
      )}
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th key={h}>
                  <button onClick={() => S(sort === i + 1 ? -sort : i + 1)}>
                    {h}
                    {!compact && <ArrowUpDown size={12} />}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.slice(start, start + (compact ? 5 : 12)).map((r, i) => (
              <tr key={i}>
                {headers.map((h, j) => (
                  <td key={h}>
                    {h === "Status" ? (
                      <span className={"badge " + r[j]}>{r[j]}</span>
                    ) : typeof r[j] === "number" &&
                      /Revenue|Profit|Spend|Target|Value/.test(h) ? (
                      money(r[j])
                    ) : (
                      r[j]
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!compact && (
        <div className="row foot">
          {data.length ? start + 1 : 0}–{Math.min(start + 12, data.length)} of{" "}
          {data.length}
          <span className="grow" />
          <button disabled={!start} onClick={() => P(page - 1)}>
            Previous
          </button>
          <button
            disabled={start + 12 >= data.length}
            onClick={() => P(start / 12 + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
export function Stats({ items }) {
  return (
    <div className="stats">
      {items.map(([k, v]) => (
        <section key={k}>
          {k}
          <strong>{v}</strong>
        </section>
      ))}
    </div>
  );
}
export async function download(rows, excel = false) {
  if (excel) {
    const { default: write } = await import("write-excel-file/browser");
    return write(rows.map((r) => r.map((value) => ({ value })))).toFile(
      "SalesPulse.xlsx",
    );
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        "\uFEFF" +
          rows
            .map((r) => r.map((v) => JSON.stringify(String(v))).join(","))
            .join("\n"),
      ],
      { type: "text/csv" },
    ),
  );
  a.download = "SalesPulse.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
