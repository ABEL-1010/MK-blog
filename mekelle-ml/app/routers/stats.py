"""General-purpose statistics endpoints.

These are building blocks: the profile stats card, the analytics
significance badges and the Stats Lab can all call them.
"""

from fastapi import APIRouter

from app.schemas.stats import (
    DescriptiveOut,
    IntervalOut,
    MeanCIIn,
    PoissonRateIn,
    ProportionCIIn,
    SampleIn,
    TestOut,
    TwoProportionIn,
    TwoSampleIn,
)
from app.services import descriptive, inference

router = APIRouter(prefix="/stats", tags=["statistics"])


@router.post("/describe", response_model=DescriptiveOut)
def describe(body: SampleIn):
    """Mean, median, spread, quartiles, skewness, kurtosis and outliers."""
    return descriptive.describe(body.values)


@router.post("/ci/mean", response_model=IntervalOut)
def mean_ci(body: MeanCIIn):
    """t confidence interval for a population mean."""
    return inference.mean_ci(body.values, body.confidence)


@router.post("/ci/proportion", response_model=IntervalOut)
def proportion_ci(body: ProportionCIIn):
    """Wilson (default) or Wald confidence interval for a proportion."""
    return inference.proportion_ci(body.successes, body.trials, body.confidence, body.method)


@router.post("/test/two-sample-t", response_model=TestOut)
def two_sample_t(body: TwoSampleIn):
    """Compare two means, e.g. reading time of long vs short articles."""
    return inference.two_sample_t_test(
        body.a, body.b, body.alternative, body.alpha, body.equal_var
    )


@router.post("/test/two-proportion", response_model=TestOut)
def two_proportion(body: TwoProportionIn):
    """Compare two rates, e.g. save rate of title A vs title B."""
    return inference.two_proportion_z_test(
        body.successes_a,
        body.trials_a,
        body.successes_b,
        body.trials_b,
        body.alternative,
        body.alpha,
    )


@router.post("/test/poisson-rate", response_model=TestOut)
def poisson_rate(body: PoissonRateIn):
    """Compare two event rates, e.g. views this week vs last week."""
    return inference.poisson_rate_test(
        body.count_a,
        body.exposure_a,
        body.count_b,
        body.exposure_b,
        body.alternative,
        body.alpha,
    )
