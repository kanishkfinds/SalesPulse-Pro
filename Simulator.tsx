import { useState } from "react";
import { Stats, Panel } from "./ui";
import { short, pct, sum } from "./data";
export default function Simulator({ now }) {
  const [a, A] = useState([0, 0, 0, 0, 0, 0]);
  const [price, marketing, discount, cost, demand, inventory] = a.map(
    (x) => 1 + x / 100,
  );
  const q = Math.min(demand, inventory),
    revenue = sum(now) * price * (2 - discount) * q,
    margin = revenue - sum(now, 6) * cost * q,
    spend = sum(now) * 0.05 * marketing;
  return (
    <>
      <Stats
        items={[
          ["Revenue", short(revenue)],
          ["After marketing", short(margin - spend)],
          ["Gross margin", pct((100 * margin) / revenue)],
          [
            "Units to break even",
            margin > 0
              ? Math.ceil((spend * sum(now, 4) * q) / margin)
              : "Unreachable",
          ],
        ]}
      />
      <Panel
        title="Scenario assumptions"
        tools={<button onClick={() => A(a.map(() => 0))}>Reset</button>}
      >
        {[
          "Selling price",
          "Marketing spend",
          "Additional discount",
          "Unit cost",
          "Demand",
          "Available inventory",
        ].map((v, i) => (
          <label className="slider" key={v}>
            {v}
            <input
              type="range"
              min={i === 2 ? 0 : -50}
              max="50"
              value={a[i]}
              onChange={(e) =>
                A(a.map((x, j) => (i === j ? +e.target.value : x)))
              }
            />
            {a[i]}%
          </label>
        ))}
        <p>
          Baseline marketing is 5% of historical revenue. Inventory starts at
          units sold and caps demand. Price and advertising do not change demand
          automatically. Break-even covers marketing only.
        </p>
      </Panel>
    </>
  );
}
