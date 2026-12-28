"""Write the catalog the web app loads, and sample rankings for its tests.

The app has its own copy of the scoring code in TypeScript, so tests/ranking.test.ts
checks it against these.
"""

import json
from pathlib import Path

from engine import LEO, load_catalog, order

ROOT = Path(__file__).resolve().parents[1]


def main():
    catalog = load_catalog()
    products = [{
        "id": p["id"], "category": p["category"], "name": p["name"], "type": p["type"], "tags": p["tags"],
        "price": p["price"], "rating": p["rating"], "reviews": p["reviews"], "seller": p["seller"],
        "inStock": p["stock"] == "In stock", "arrives": p["arrives"], "url": p["url"],
        "trend": {"us": p["trend_us"], "ca": p["trend_ca"], "growth": p["growth_us"]},
    } for p in catalog]
    (ROOT / "src" / "data" / "catalog.json").write_text(json.dumps(products, indent=1) + "\n")

    cases = []
    searches = [(LEO["category"], LEO["budget"], list(LEO["interests"]))]
    for category in sorted({p["category"] for p in catalog}):
        tags = sorted({t for p in catalog if p["category"] == category for t in p["tags"]})
        searches += [(category, b, i) for b in (30, 50, 100, 200) for i in ([], tags[:1], tags[:4], tags)]
    for category, budget, interests in searches:
        group = [p for p in catalog if p["category"] == category and p["price"] <= budget]
        cases.append({"ids": [p["id"] for p in group], "budget": budget, "interests": interests,
                      "ranked": [p["id"] for p in order(group, budget, interests)]})
    (ROOT / "tests" / "rankings.json").write_text(json.dumps(cases) + "\n")
    print(f"{len(products)} products, {len(cases)} test rankings")


if __name__ == "__main__":
    main()
