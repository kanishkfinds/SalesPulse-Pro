export const date = (d: number) =>
  new Date(Date.UTC(2023, 11, 18 + d)).toISOString().slice(0, 10);
export const day = (d: number) =>
  new Date(date(d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
export const money = (v: number) => "₹" + Math.round(v).toLocaleString("en-IN");
export const short = (v: number) =>
  Math.abs(v) >= 1e7
    ? "₹" + (v / 1e7).toFixed(2) + " Cr"
    : Math.abs(v) >= 1e5
      ? "₹" + (v / 1e5).toFixed(2) + " L"
      : money(v);
export const pct = (v: number) =>
  Number.isFinite(v) ? v.toFixed(1) + "%" : "—";
export const sum = (a: number[][], i = 5) =>
  a.reduce((s, r) => s + (i === 10 ? r[5] - r[6] : i === 11 ? 1 : r[i]), 0);
export const metrics = (a: number[][]) => [
  sum(a),
  sum(a, 10),
  a.length,
  sum(a) / (a.length || 1),
  sum(a, 4),
];
export function analyze(data, days, cat, city, channel) {
  const { catalog, cats, cities, rows } = data;
  const all: number[][] = rows.filter(
    (r) =>
      (!cat || cats[catalog[r[1]][1]] === cat) &&
      (!city || cities[r[2] % 20] === city) &&
      (!channel || r[8] === +(channel === "Online")),
  );
  const now = all.filter((r) => r[0] >= 1096 - days),
    before = all.filter((r) => r[0] >= 1096 - days * 2 && r[0] < 1096 - days);
  const daily = Object.groupBy(all, (r) => r[0]);
  const series = Array.from({ length: days * 2 }, (_, i) =>
    metrics(daily[1096 - days * 2 + i] || []),
  );
  const groups = Object.groupBy(now, (r) => r[1]);
  const products = catalog
    .map(([name, c, p, stock], i) => {
      const a = groups[i] || [],
        units = sum(a, 4),
        rate = units / days,
        cover = stock / rate;
      return [
        name,
        cats[c],
        units,
        sum(a),
        sum(a, 10),
        stock,
        Math.ceil(cover),
        Math.max(0, Math.ceil(30 * rate - stock)),
        cover < 7
          ? "Critical"
          : cover < 21
            ? "Reorder"
            : cover > 90
              ? "Overstock"
              : "Healthy",
      ];
    })
    .filter((p) => p[2])
    .sort((a, b) => b[3] - a[3]);
  let cumulative = 0;
  const revenue = sum(now);
  for (const p of products) {
    p.push(cumulative < 0.8 ? "A" : cumulative < 0.95 ? "B" : "C");
    cumulative += p[3] / revenue;
    p.push(pct(cumulative * 100), (p[2] / p[5]).toFixed(2));
  }
  const categories = cats
    .map((name, i) => ({
      name,
      value: sum(now.filter((r) => catalog[r[1]][1] === i)),
    }))
    .filter((x) => x.value)
    .sort((a, b) => b.value - a.value);
  return { all, now, before, series, products, categories };
}
export function bucket(a: number[][], metric: number, weekly: boolean) {
  if (!weekly) return a.map((row) => row[metric]);
  return Array.from({ length: Math.ceil(a.length / 7) }, (_, i) => {
    const week = a.slice(i * 7, i * 7 + 7);
    const total = (k) => week.reduce((s, r) => s + r[k], 0);
    return metric === 3 ? total(0) / (total(2) || 1) : total(metric);
  });
}
