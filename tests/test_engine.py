import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "ranking"))

from engine import LEO, WEIGHTS, load_catalog, order, rank, score  # noqa: E402

CATALOG = load_catalog()
BY_ID = {p["id"]: p for p in CATALOG}


def test_catalog():
    assert len(CATALOG) == 47
    assert len({p["category"] for p in CATALOG}) == 6
    assert min(p["rating"] for p in CATALOG) >= 4.3


def test_leo_gets_the_three_picks_from_the_pitch():
    picks, dropped = rank(CATALOG, **LEO)
    assert [(p["id"], round(p["score"], 3)) for p in picks] == [("P04", 0.513), ("P03", 0.455), ("P06", 0.385)]
    assert dropped["P01"] == "already gave a lantern"
    assert "too late" in dropped["P02"]


def test_hard_constraints_are_never_traded_for_score():
    for budget in (15, 30, 60, 120):
        for days in (1, 2, 3, 5):
            for p in rank(CATALOG, budget=budget, max_days=days)[0]:
                assert p["price"] <= budget and p["delivery_days"] <= days and p["stock"] == "In stock"


def test_growth_from_a_near_zero_base_does_not_win():
    # spa gift sets were up 1,333% on a search score of 0.5 out of 100
    spike, steady = BY_ID["P38"], BY_ID["P15"]
    assert spike["growth_us"] > 1000
    assert score(spike, 100, ())[1]["trend"] < 0.2 < score(steady, 100, ())[1]["trend"]


def test_rating_breaks_a_tie_with_a_trendier_item():
    # P29 trends more, P30 is rated higher and P29 is under the 4.5 floor
    picks = order([BY_ID["P29"], BY_ID["P30"]], budget=75)
    assert picks[0]["id"] == "P30"
    assert picks[0]["score"] > score(BY_ID["P30"], 75, ())[0]


def test_scores_stay_between_zero_and_one():
    assert sum(WEIGHTS.values()) == pytest.approx(1)
    assert all(0 <= score(p, 50, ("camping",))[0] <= 1 for p in CATALOG)
