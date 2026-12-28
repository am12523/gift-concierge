"""Filter the gift catalog on hard constraints, then rank what is left.

    python ranking/engine.py                       # the demo search for Leo
    python ranking/engine.py --category "Home Coffee Bar" --interests coffee tea --budget 75
"""

import argparse
import csv
import math
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data"

WEIGHTS = {"interest": 0.30, "trend": 0.30, "rating": 0.25, "reviews": 0.10, "budget": 0.05}

# Search interest that starts near zero can grow 1,000% and still be tiny, so the
# level of interest counts for most of the trend score and growth is capped.
GROWTH_SHARE = 0.15
GROWTH_CAP = 100.0

# If two neighbors disagree (one trends more, the other is rated higher) and the
# trendier one is rated below this, the better-rated one gets a small bump.
RATING_FLOOR = 4.5
TIE_BREAK = 0.05


def number(text):
    return float(text) if text else None


def load_catalog():
    with open(DATA / "trends.csv", newline="") as f:
        trends = {r["id"]: r for r in csv.DictReader(f)}
    catalog = []
    with open(DATA / "products.csv", newline="") as f:
        for r in csv.DictReader(f):
            t = trends[r["id"]]
            catalog.append({
                **r,
                "tags": r["tags"].split(";"),
                "price": float(r["price"]),
                "rating": number(r["rating"]),
                "reviews": int(r["reviews"] or 0),
                "delivery_days": number(r["delivery_days"]),
                "trend_us": number(t["us_score"]),
                "trend_ca": number(t["ca_score"]),
                "growth_us": number(t["us_growth_pct"]),
            })
    return catalog


def why_excluded(p, budget, max_days, category=None, skip_types=(), interests=()):
    """First hard constraint the product breaks, or None if it passes them all."""
    if p["stock"] != "In stock":
        return "out of stock"
    if category and p["category"] != category:
        return f"not in {category}"
    if p["price"] > budget:
        return f"over budget (${p['price']:.2f})"
    if p["delivery_days"] is not None and p["delivery_days"] > max_days:
        return f"arrives {p['arrives']}, too late"
    if p["type"] in skip_types:
        return f"already gave a {p['type']}"
    if interests and not set(interests) & set(p["tags"]):
        return "no interest in common"
    return None


def clamp(x):
    return max(0.0, min(1.0, x))


def score(p, budget, interests):
    """Weighted 0-1 score plus the parts it is made of."""
    us, ca = p["trend_us"], p["trend_ca"]
    if us is not None and ca is not None:
        level = 0.7 * us + 0.3 * ca
    else:
        level = us or ca or 0.0
    growth = clamp((p["growth_us"] or 0) / GROWTH_CAP)
    parts = {
        "interest": len(set(interests) & set(p["tags"])) / len(interests) if interests else 0.5,
        "trend": (1 - GROWTH_SHARE) * clamp(level / 100) + GROWTH_SHARE * growth,
        "rating": clamp(((p["rating"] or 3) - 3) / 2),
        "reviews": clamp(math.log10(p["reviews"] + 1) / math.log10(10_001)),
        "budget": clamp(1 - p["price"] / budget),
    }
    return round(sum(WEIGHTS[k] * v for k, v in parts.items()), 4), parts


def order(products, budget, interests=()):
    """Score and sort products, with the tie-break for trend vs. rating."""
    picks = []
    for p in products:
        total, parts = score(p, budget, interests)
        picks.append({**p, "score": total, "parts": parts})
    key = lambda p: (-p["score"], -p["reviews"], p["price"])
    picks.sort(key=key)
    for a, b in zip(picks, picks[1:]):
        trend_a, trend_b = round(a["trend_us"] or 0, 2), round(b["trend_us"] or 0, 2)
        if trend_a == trend_b:
            continue
        trendy, other = (a, b) if trend_a > trend_b else (b, a)
        if (trendy["rating"] or 0) < RATING_FLOOR and (other["rating"] or 0) > (trendy["rating"] or 0):
            other["score"] = round(min(1.0, other["score"] + TIE_BREAK), 4)
    return sorted(picks, key=key)


def rank(catalog, budget=50, max_days=3, category=None, skip_types=(), interests=()):
    """Returns (ranked products, {id: reason it was left out})."""
    dropped = {p["id"]: why_excluded(p, budget, max_days, category, skip_types, interests) for p in catalog}
    dropped = {pid: reason for pid, reason in dropped.items() if reason}
    return order([p for p in catalog if p["id"] not in dropped], budget, interests), dropped


LEO = {
    "budget": 50, "max_days": 3, "category": "Camping & Outdoors", "skip_types": ("lantern",),
    "interests": ("camping", "hiking", "outdoors", "road trips", "backyard", "everyday"),
}


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--category", default=LEO["category"])
    p.add_argument("--interests", nargs="*", default=LEO["interests"])
    p.add_argument("--budget", type=float, default=LEO["budget"])
    p.add_argument("--max-days", type=int, default=LEO["max_days"])
    p.add_argument("--skip-types", nargs="*", default=LEO["skip_types"])
    args = p.parse_args()

    picks, dropped = rank(load_catalog(), **vars(args))
    for k, r in enumerate(picks, 1):
        parts = "  ".join(f"{name} {v:.2f}" for name, v in r["parts"].items())
        print(f"{k}. {r['name'][:48]:48} ${r['price']:<7.2f} {r['score']:.3f}   {parts}")
    print("\nLeft out:")
    names = {r["id"]: r["name"] for r in load_catalog() if r["category"] == args.category}
    for pid, reason in dropped.items():
        if pid in names:
            print(f"   {names[pid][:48]:48} {reason}")


if __name__ == "__main__":
    main()
