"""Ranking algorithms for the leaderboard and reviews."""

from collections.abc import Sequence

import numpy as np

from app.services.descriptive import z_scores
from app.services.inference import wilson_interval


def rank_authors(
    authors: Sequence[dict], weights: dict[str, float], confidence: float = 0.95
) -> list[dict]:
    """Rank authors by a weighted sum of standardized metrics.

    Each metric is converted to a z-score first, so a metric with large raw
    numbers (views) cannot drown out one with small numbers (articles).
    Views and comments are log-transformed because their distributions are
    heavily right-skewed. The save rate uses the Wilson lower bound, so an
    author with 1 save out of 2 views does not beat one with 40 out of 100.

    Saves are capped at views. A save without a recorded view is possible
    (views were reset when unique-view tracking started, and an article can
    be saved from a list), but a proportion above 1 is meaningless.
    """
    if not authors:
        return []

    saves = [min(a["saves"], a["views"]) for a in authors]
    save_rate_lower = [
        wilson_interval(s, a["views"], confidence)[0] for s, a in zip(saves, authors)
    ]
    metrics = {
        "articles": z_scores([a["articles"] for a in authors]),
        "views": z_scores(np.log1p([a["views"] for a in authors])),
        "save_rate": z_scores(save_rate_lower),
        "comments": z_scores(np.log1p([a["comments"] for a in authors])),
    }

    rows = []
    for i, author in enumerate(authors):
        z = {name: values[i] for name, values in metrics.items()}
        score = sum(weights.get(name, 0.0) * value for name, value in z.items())
        rows.append(
            {
                "id": author["id"],
                "name": author.get("name"),
                "score": score,
                "z_scores": z,
                "save_rate": saves[i] / author["views"] if author["views"] else 0.0,
                "save_rate_lower": save_rate_lower[i],
            }
        )

    rows.sort(key=lambda r: r["score"], reverse=True)
    return [{"rank": i + 1, **row} for i, row in enumerate(rows)]


def bayesian_average(items: Sequence[dict], prior_weight: float | None = None) -> list[dict]:
    """Shrink each item's mean rating toward the global mean.

        bayesian_mean = (m * C + sum(ratings)) / (m + n)

    C is the global mean rating and m is the prior weight, a pseudo-count of
    "average" ratings every item starts with. Items with few ratings stay
    close to C. Items with many ratings move toward their own mean.
    """
    all_ratings = [r for item in items for r in item["ratings"]]
    global_mean = float(np.mean(all_ratings)) if all_ratings else 0.0
    if prior_weight is None:
        prior_weight = max(1.0, float(np.mean([len(item["ratings"]) for item in items])))

    rows = []
    for item in items:
        ratings = item["ratings"]
        n = len(ratings)
        rows.append(
            {
                "id": item["id"],
                "count": n,
                "raw_mean": float(np.mean(ratings)) if n else None,
                "bayesian_mean": (prior_weight * global_mean + float(np.sum(ratings)))
                / (prior_weight + n),
            }
        )
    rows.sort(key=lambda r: r["bayesian_mean"], reverse=True)
    return [{"rank": i + 1, **row} for i, row in enumerate(rows)]
