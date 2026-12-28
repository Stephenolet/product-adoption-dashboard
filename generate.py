"""Generate fictional weekly aggregate data for the dashboard."""
import csv
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FIELDS = ["week", "zone", "facilitator", "enrolled", "bundle", "product_a",
          "product_b", "no_order", "deposits"]


def generate():
    rng = random.Random(42)
    rows = []
    for week in range(1, 9):
        for zone in range(3):
            for worker in range(4):
                enrolled = rng.randint(16, 26) + week * 2
                rate = 0.12 + (2-zone)*0.035 + (3-worker)*0.012
                bundle = round(enrolled * rate)
                a = round((enrolled-bundle) * rng.uniform(.40, .47))
                b = round((enrolled-bundle) * rng.uniform(.24, .30))
                deposits = round(bundle * min(.96, .92-zone*.12-worker*.025-week*.008))
                rows.append(dict(week=week, zone=f"Zone {chr(65+zone)}",
                    facilitator=f"F{zone*4+worker+1:02}", enrolled=enrolled,
                    bundle=bundle, product_a=a, product_b=b,
                    no_order=enrolled-bundle-a-b, deposits=deposits))
    with (ROOT / "weekly.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, FIELDS)
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    generate()
