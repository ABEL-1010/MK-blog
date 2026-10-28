"""Request and response models for ranking endpoints."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator

# Metrics the ranking knows. An unknown key in the weights is rejected rather
# than silently ignored, so a typo cannot quietly drop a metric.
RankingMetric = Literal["articles", "views", "save_rate", "comments"]


class AuthorActivity(BaseModel):
    id: str
    name: str | None = None
    articles: int = Field(ge=0)
    views: int = Field(ge=0)
    saves: int = Field(ge=0)
    comments: int = Field(ge=0)


class AuthorRankingIn(BaseModel):
    authors: list[AuthorActivity] = Field(min_length=1)
    confidence: float = Field(default=0.95, gt=0, lt=1)
    # How much each standardized metric contributes to the final score.
    # The leaderboard always sends its own weights from NestJS. This default
    # only applies to direct callers such as notebooks or the /docs page.
    weights: dict[RankingMetric, float] = Field(
        default={"articles": 0.4, "views": 0.2, "save_rate": 0.25, "comments": 0.15}
    )

    @field_validator("weights")
    @classmethod
    def check_weights(cls, weights: dict[str, float]) -> dict[str, float]:
        if any(w < 0 for w in weights.values()):
            raise ValueError("weights must be non-negative")
        if sum(weights.values()) == 0:
            raise ValueError("at least one weight must be positive")
        return weights


class RankedAuthor(BaseModel):
    rank: int
    id: str
    name: str | None
    score: float = Field(description="Weighted sum of z-scores")
    z_scores: dict[str, float]
    save_rate: float
    save_rate_lower: float = Field(description="Wilson lower bound of saves / views")


class RatedItem(BaseModel):
    id: str
    ratings: list[float] = Field(description="Individual ratings, e.g. 1 to 5 stars")


class BayesianAverageIn(BaseModel):
    items: list[RatedItem] = Field(min_length=1)
    prior_weight: float | None = Field(
        default=None,
        gt=0,
        description="Pseudo-count m. Defaults to the mean number of ratings per item.",
    )


class BayesianAverageOut(BaseModel):
    rank: int
    id: str
    count: int
    raw_mean: float | None
    bayesian_mean: float
