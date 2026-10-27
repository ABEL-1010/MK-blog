"""Request and response models for the statistics endpoints."""

from typing import Literal

from pydantic import BaseModel, Field, model_validator

Confidence = Field(default=0.95, gt=0, lt=1, description="Confidence level, e.g. 0.95")
Alternative = Literal["two-sided", "greater", "less"]


# ---------- Descriptive statistics ----------


class SampleIn(BaseModel):
    values: list[float] = Field(min_length=1, description="The observed data")


class DescriptiveOut(BaseModel):
    n: int
    mean: float
    median: float
    mode: list[float]
    variance: float | None = Field(description="Sample variance (n - 1); null when n < 2")
    std: float | None
    min: float
    max: float
    range: float
    q1: float
    q3: float
    iqr: float
    skewness: float | None
    kurtosis: float | None = Field(description="Excess kurtosis (normal = 0)")
    cv: float | None = Field(description="Coefficient of variation, std / mean")
    outliers: list[float] = Field(description="Values beyond 1.5 * IQR from the quartiles")


# ---------- Confidence intervals ----------


class MeanCIIn(SampleIn):
    confidence: float = Confidence


class ProportionCIIn(BaseModel):
    successes: int = Field(ge=0)
    trials: int = Field(gt=0)
    confidence: float = Confidence
    method: Literal["wilson", "wald"] = "wilson"

    @model_validator(mode="after")
    def check_counts(self):
        if self.successes > self.trials:
            raise ValueError("successes cannot exceed trials")
        return self


class IntervalOut(BaseModel):
    estimate: float
    lower: float
    upper: float
    confidence: float
    method: str


# ---------- Hypothesis tests ----------


class TwoSampleIn(BaseModel):
    a: list[float] = Field(min_length=2)
    b: list[float] = Field(min_length=2)
    alternative: Alternative = "two-sided"
    alpha: float = Field(default=0.05, gt=0, lt=1)
    equal_var: bool = Field(default=False, description="False runs Welch's t-test")


class TwoProportionIn(BaseModel):
    successes_a: int = Field(ge=0)
    trials_a: int = Field(gt=0)
    successes_b: int = Field(ge=0)
    trials_b: int = Field(gt=0)
    alternative: Alternative = "two-sided"
    alpha: float = Field(default=0.05, gt=0, lt=1)

    @model_validator(mode="after")
    def check_counts(self):
        if self.successes_a > self.trials_a or self.successes_b > self.trials_b:
            raise ValueError("successes cannot exceed trials")
        return self


class PoissonRateIn(BaseModel):
    count_a: int = Field(ge=0, description="Events in period A, e.g. views this week")
    exposure_a: float = Field(gt=0, description="Length of period A, e.g. 7 days")
    count_b: int = Field(ge=0, description="Events in period B, e.g. views last week")
    exposure_b: float = Field(gt=0)
    alternative: Alternative = "two-sided"
    alpha: float = Field(default=0.05, gt=0, lt=1)


class TestOut(BaseModel):
    test: str
    statistic: float
    p_value: float
    alpha: float
    reject_null: bool
    effect: float | None = Field(description="Observed difference, or rate ratio for the Poisson test")
    interpretation: str
