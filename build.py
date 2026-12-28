"""Build a standalone HTML dashboard from fictional CSV data."""
import csv,json
from pathlib import Path
with open("data/adoption.csv",encoding="utf-8",newline="") as f:
 rows=list(csv.DictReader(f))
data=json.dumps(rows).replace("<","\\u003c")
template=Path("dashboard-template.html").read_text(encoding="utf-8")
Path("outputs").mkdir(exist_ok=True)
Path("outputs/dashboard.html").write_text(template.replace("__DATA__",data),encoding="utf-8")
print("Open outputs/dashboard.html")
