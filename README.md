# Agricultural Product Adoption Dashboard

An offline, interactive dashboard for a fictional agricultural product bundle programme. The week selector updates cumulative KPIs, enrollment and target-pace trends, weekly order mix, zone performance, the payment funnel, facilitator rankings and follow-up flags.

## Run

From this folder, run `python generate.py` and then `python build.py`. Open `dashboard.html` in a browser. Python 3 and a modern browser are sufficient. The charts use inline SVG and require no network connection.

## Data and interpretation

`weekly.csv` contains generated weekly aggregates by fictional zone and facilitator. Each row represents new enrollments that week. Order categories sum to enrollments, and completed deposits cannot exceed bundle orders. The dashboard sums weeks through the selected week for cumulative metrics. The order-mix chart shows the selected week only.

The enrollment target is 3,000, bundle take-up target is 15%, and deposit completion target is 80%. Projected revenue uses 50 fictional currency units per bundle and a 60% collection assumption. Zone and facilitator statuses are illustrative monitoring rules.

## Files

- `generate.py` creates deterministic fictional data.
- `build.py` validates the aggregates and builds the standalone page.
- `dashboard-template.html` and `dashboard.js` contain the layout and interactions.
- `dashboard.html` is the ready-to-open dashboard.
- `CITATION.cff` and `.zenodo.json` contain citation metadata.
