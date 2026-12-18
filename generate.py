"""Deterministic Indian retail demo. One product per order."""

import numpy as np, pandas as pd, json

r = np.random.default_rng(42)
dates = pd.date_range("2023-12-18", "2026-12-17")
cats = [
    "Electronics",
    "Fashion",
    "Home & Living",
    "Beauty",
    "Sports",
    "Grocery",
    "Books",
    "Toys",
]
cities = "Mumbai Delhi Bengaluru Hyderabad Chennai Kolkata Pune Jaipur Ahmedabad Lucknow Surat Indore Kochi Patna Nagpur Bhopal Chandigarh Mysuru Agra Vadodara".split()
items = [
    "Earbuds|Smart Watch|Speaker|Headphones|Power Bank",
    "Denim Jacket|Cotton Tee|Sneakers|Kurta|Handbag",
    "Table Lamp|Cushion|Rug|Chair|Planter",
    "Serum|Lip Balm|Sunscreen|Moisturizer|Cleanser",
    "Yoga Mat|Dumbbells|Football|Cricket Bat|Racket",
    "Tea|Coffee|Almonds|Honey|Rice",
    "Atlas|Journal|Novel|Cookbook|Workbook",
    "Puzzle|Blocks|Doll|Train|Robot",
]
catalog = []
for i in range(500):
    c = i % 8
    catalog.append(
        [
            items[c].split("|")[i // 8 % 5] + " " + str(100 + i // 40),
            c,
            int(
                r.uniform(0.65, 1.35) * [3400, 2200, 1700, 950, 1400, 450, 480, 850][c]
            ),
            int(r.integers(35, 380)),
        ]
    )
rows = []
for j, d in enumerate(dates):
    event = d.strftime("%m%d") in ["0126", "0815", "1225"] or str(d.date()) in [
        "2024-03-25",
        "2025-03-14",
        "2026-03-04",
        "2024-11-01",
        "2025-10-20",
        "2026-11-08",
    ]
    n = r.poisson(
        (120 + j * 0.068)
        * (
            1
            + 0.24 * (d.weekday() > 4)
            + 0.25 * (d.month in [10, 11])
            + event * 0.8
            + 0.13 * np.sin(j * 0.31)
        )
        * r.uniform(0.85, 1.15)
    )
    for i in range(n):
        sku = int(r.random() ** 1.45 * 500)
        p = catalog[sku][2]
        q = int(r.integers(1, 4))
        off = int(r.choice([0, 0, 5, 10, 15, 20])) + 5 * event
        rows.append(
            [
                j,
                sku,
                int(r.random() ** 1.4 * 30),
                int(r.random() ** 1.6 * 15000),
                q,
                round(p * q * (1 - off / 100)),
                round(p * q * (0.54 + 0.02 * (sku % 9))),
                off,
                int(r.random() < 0.55),
                int(event),
            ]
        )
assert len(rows) > 150000
json.dump(
    dict(cats=cats, cities=cities, catalog=catalog, rows=rows),
    open("public/data.json", "w"),
    separators=(",", ":"),
)
print(len(rows))
