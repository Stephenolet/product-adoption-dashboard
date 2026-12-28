"""Build the self-contained HTML dashboard from fictional weekly aggregates."""
import csv
import json
from pathlib import Path
from generate import ROOT, FIELDS

with (ROOT / "weekly.csv").open(encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))
for row in rows:
    for field in FIELDS:
        if field not in ("zone", "facilitator"):
            row[field] = int(row[field])
    assert sum(row[k] for k in ("bundle", "product_a", "product_b", "no_order")) == row["enrolled"]
    assert 0 <= row["deposits"] <= row["bundle"]
template = (ROOT / "dashboard-template.html").read_text(encoding="utf-8")
output = template.replace("__SCRIPT__", (ROOT / "dashboard.js").read_text(encoding="utf-8"))
output = output.replace("__DATA__", json.dumps(rows).replace("<", "\\u003c"))
(ROOT / "dashboard.html").write_text(output, encoding="utf-8")
print("Built dashboard.html")
