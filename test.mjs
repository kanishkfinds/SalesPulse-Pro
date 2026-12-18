import test from "node:test";
import assert from "node:assert/strict";
import data from "./public/data.json" with { type: "json" };
import models from "./public/models.json" with { type: "json" };
import { analyze, metrics, sum, bucket, date } from "./data.ts";
test("totals reconcile for national and filtered orders", () => {
  for (const args of [
    [30, "", "", ""],
    [90, "Electronics", "Mumbai", "Online"],
  ]) {
    const { now, products, categories, series } = analyze(data, ...args);
    assert.ok(now.length);
    assert.equal(sum(now), sum(products, 3));
    assert.equal(
      sum(now),
      categories.reduce((s, c) => s + c.value, 0),
    );
    assert.equal(sum(now, 10), sum(products, 4));
    assert.equal(sum(now), sum(series.slice(args[0]), 0));
    if (args[1])
      assert.ok(
        now.every((r) => r[1] % 8 === 0 && r[2] % 20 === 0 && r[8] === 1),
      );
  }
});
test("AOV weights orders and handles days with no sales", () => {
  const a = data.rows.slice(0, 23);
  assert.equal(
    bucket(
      [metrics(a.slice(0, 1)), metrics([]), metrics(a.slice(1))],
      3,
      true,
    )[0],
    sum(a) / 23,
  );
});
test("forecast boundaries and evaluation metrics", () => {
  assert.equal(date(1096), "2026-12-18");
  for (const group of Object.values(models)) {
    assert.equal(Object.keys(group).length, 8);
    for (const m of Object.values(group)) {
      assert.equal(m.forecast.length, 90);
      assert.ok(m.forecast.every((v) => v >= 0));
      assert.ok(m.width[0] <= m.width[1]);
      assert.equal(m.error.length, 360);
      for (const h of [7, 14, 30, 60, 90])
        assert.ok(m.scores[h].every(Number.isFinite));
    }
  }
});
