"""Confidence intervals and hypothesis tests."""

import math
from collections.abc import Sequence

import numpy as np
from scipy import stats

from app.services.errors import StatsError


def _z_critical(confidence: float) -> float:
    return float(stats.norm.ppf(1 - (1 - confidence) / 2))


# ---------------------------------------------------------------------------
# Confidence intervals
# ---------------------------------------------------------------------------


def mean_ci(values: Sequence[float], confidence: float = 0.95) -> dict:
    """t-interval for the population mean: mean +/- t(n-1) * s / sqrt(n)."""
    x = np.asarray(values, dtype=float)
    n = int(x.size)
    if n < 2:
        raise StatsError("A confidence interval for the mean needs at least 2 values")
    mean = float(x.mean())
    se = float(np.std(x, ddof=1)) / math.sqrt(n)
    t_crit = float(stats.t.ppf(1 - (1 - confidence) / 2, df=n - 1))
    margin = t_crit * se
    return {
        "estimate": mean,
        "lower": mean - margin,
        "upper": mean + margin,
        "confidence": confidence,
        "method": f"t-interval (df={n - 1})",
    }


def wilson_interval(successes: int, trials: int, confidence: float = 0.95) -> tuple[float, float]:
    """Wilson score interval for a binomial proportion.

    Unlike the Wald interval it stays inside [0, 1] and behaves well for small
    samples or proportions near 0 or 1, which is why it is used for ranking.
    """
    if trials <= 0:
        return 0.0, 0.0
    if not 0 <= successes <= trials:
        raise StatsError(
            f"successes must be between 0 and trials, got {successes} of {trials}"
        )
    z = _z_critical(confidence)
    p = successes / trials
    denom = 1 + z**2 / trials
    center = (p + z**2 / (2 * trials)) / denom
    half = z * math.sqrt(p * (1 - p) / trials + z**2 / (4 * trials**2)) / denom
    return max(0.0, center - half), min(1.0, center + half)


def proportion_ci(
    successes: int, trials: int, confidence: float = 0.95, method: str = "wilson"
) -> dict:
    if trials <= 0:
        raise StatsError("trials must be positive")
    p = successes / trials
    if method == "wilson":
        lower, upper = wilson_interval(successes, trials, confidence)
    elif method == "wald":
        margin = _z_critical(confidence) * math.sqrt(p * (1 - p) / trials)
        lower, upper = max(0.0, p - margin), min(1.0, p + margin)
    else:
        raise StatsError(f"Unknown method: {method}")
    return {
        "estimate": p,
        "lower": lower,
        "upper": upper,
        "confidence": confidence,
        "method": method,
    }


# ---------------------------------------------------------------------------
# Hypothesis tests
# ---------------------------------------------------------------------------

_H1_WORDS = {"two-sided": "differs from", "greater": "is greater than", "less": "is less than"}


def _p_value_from_z(z: float, alternative: str) -> float:
    if alternative == "greater":
        return float(stats.norm.sf(z))
    if alternative == "less":
        return float(stats.norm.cdf(z))
    return float(2 * stats.norm.sf(abs(z)))


def _verdict(p_value: float, alpha: float, h1: str) -> tuple[bool, str]:
    if p_value < alpha:
        return True, f"p = {p_value:.4f} < alpha = {alpha}: reject H0. The data support that {h1}."
    return False, (
        f"p = {p_value:.4f} >= alpha = {alpha}: fail to reject H0. "
        f"There is not enough evidence that {h1}."
    )


def two_sample_t_test(
    a: Sequence[float],
    b: Sequence[float],
    alternative: str = "two-sided",
    alpha: float = 0.05,
    equal_var: bool = False,
) -> dict:
    """Compare two means. Welch's t-test by default, which does not assume equal variances."""
    xa, xb = np.asarray(a, dtype=float), np.asarray(b, dtype=float)
    if xa.size < 2 or xb.size < 2:
        raise StatsError("Each group needs at least 2 values")
    if np.std(xa) == 0 and np.std(xb) == 0:
        raise StatsError("Both groups are constant, the t statistic is undefined")
    result = stats.ttest_ind(xa, xb, equal_var=equal_var, alternative=alternative)
    p_value = float(result.pvalue)
    reject, text = _verdict(
        p_value, alpha, f"the mean of A {_H1_WORDS[alternative]} the mean of B"
    )
    return {
        "test": "Student t-test" if equal_var else "Welch t-test",
        "statistic": float(result.statistic),
        "p_value": p_value,
        "alpha": alpha,
        "reject_null": reject,
        "effect": float(xa.mean() - xb.mean()),
        "interpretation": text,
    }


def two_proportion_z_test(
    successes_a: int,
    trials_a: int,
    successes_b: int,
    trials_b: int,
    alternative: str = "two-sided",
    alpha: float = 0.05,
) -> dict:
    """Pooled two-proportion z-test, e.g. save rate of title A vs title B."""
    p_a, p_b = successes_a / trials_a, successes_b / trials_b
    pooled = (successes_a + successes_b) / (trials_a + trials_b)
    se = math.sqrt(pooled * (1 - pooled) * (1 / trials_a + 1 / trials_b))
    if se > 0:
        z = (p_a - p_b) / se
        p_value = _p_value_from_z(z, alternative)
    else:
        # Both groups are all successes or all failures: no evidence of a difference.
        z, p_value = 0.0, 1.0
    reject, text = _verdict(
        p_value, alpha, f"proportion A {_H1_WORDS[alternative]} proportion B"
    )
    return {
        "test": "two-proportion z-test",
        "statistic": z,
        "p_value": p_value,
        "alpha": alpha,
        "reject_null": reject,
        "effect": p_a - p_b,
        "interpretation": text,
    }


def poisson_rate_test(
    count_a: int,
    exposure_a: float,
    count_b: int,
    exposure_b: float,
    alternative: str = "two-sided",
    alpha: float = 0.05,
) -> dict:
    """Exact conditional test comparing two Poisson rates.

    Under H0 (equal rates), given the total n = a + b, the count in A follows
    Binomial(n, exposure_a / (exposure_a + exposure_b)). Useful for questions
    like "did this week's views really go up compared to last week?".
    The effect is the rate ratio A / B, or null when B has no events.
    """
    n = count_a + count_b
    if n == 0:
        raise StatsError("No events in either period, there is nothing to compare")
    p0 = exposure_a / (exposure_a + exposure_b)
    result = stats.binomtest(count_a, n, p0, alternative=alternative)
    rate_a, rate_b = count_a / exposure_a, count_b / exposure_b
    p_value = float(result.pvalue)
    reject, text = _verdict(p_value, alpha, f"rate A {_H1_WORDS[alternative]} rate B")
    return {
        "test": "exact Poisson rate test (conditional binomial)",
        "statistic": float(count_a),
        "p_value": p_value,
        "alpha": alpha,
        "reject_null": reject,
        "effect": rate_a / rate_b if rate_b > 0 else None,
        "interpretation": text,
    }
