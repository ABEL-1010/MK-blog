"""Descriptive statistics for a single numeric sample."""

import math
from collections.abc import Sequence

import numpy as np
from scipy import stats

from app.services.errors import StatsError


def _finite_or_none(value: float) -> float | None:
    value = float(value)
    return value if math.isfinite(value) else None


def describe(values: Sequence[float]) -> dict:
    """Summarize a sample: center, spread, shape and outliers."""
    x = np.asarray(values, dtype=float)
    if x.size == 0:
        raise StatsError("At least one value is required")
    if not np.all(np.isfinite(x)):
        raise StatsError("Values must be finite numbers")

    n = int(x.size)
    mean = float(np.mean(x))
    q1, median, q3 = (float(q) for q in np.percentile(x, [25, 50, 75]))
    iqr = q3 - q1

    # Mode: every value tied for the highest frequency.
    uniques, counts = np.unique(x, return_counts=True)
    mode = [float(u) for u in uniques[counts == counts.max()]]

    variance = std = skewness = kurtosis = cv = None
    if n >= 2:
        variance = float(np.var(x, ddof=1))
        std = math.sqrt(variance)
        if std > 0:
            # Bias-corrected sample skewness and excess kurtosis.
            skewness = _finite_or_none(stats.skew(x, bias=False)) if n >= 3 else None
            kurtosis = _finite_or_none(stats.kurtosis(x, bias=False)) if n >= 4 else None
            cv = std / mean if mean != 0 else None

    low_fence, high_fence = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    outliers = [float(v) for v in x if v < low_fence or v > high_fence]

    return {
        "n": n,
        "mean": mean,
        "median": median,
        "mode": mode,
        "variance": variance,
        "std": std,
        "min": float(x.min()),
        "max": float(x.max()),
        "range": float(x.max() - x.min()),
        "q1": q1,
        "q3": q3,
        "iqr": iqr,
        "skewness": skewness,
        "kurtosis": kurtosis,
        "cv": cv,
        "outliers": outliers,
    }


def z_scores(values: Sequence[float]) -> list[float]:
    """Standardize values to mean 0 and standard deviation 1.

    When every value is equal there is no spread, so all z-scores are 0.
    """
    x = np.asarray(values, dtype=float)
    if x.size == 0:
        return []
    std = float(np.std(x, ddof=0))
    if std == 0:
        return [0.0] * int(x.size)
    return [float(z) for z in (x - x.mean()) / std]
