"""Ranking endpoints for the leaderboard and reviews."""

from fastapi import APIRouter

from app.schemas.ranking import (
    AuthorRankingIn,
    BayesianAverageIn,
    BayesianAverageOut,
    RankedAuthor,
)
from app.services import ranking

router = APIRouter(prefix="/ranking", tags=["ranking"])


@router.post("/authors", response_model=list[RankedAuthor])
def rank_authors(body: AuthorRankingIn):
    """Leaderboard ranking from z-scored activity and Wilson-bounded save rate.

    NestJS gathers each author's counts from Postgres and posts them here.
    """
    return ranking.rank_authors(
        [a.model_dump() for a in body.authors], body.weights, body.confidence
    )


@router.post("/bayesian-average", response_model=list[BayesianAverageOut])
def bayesian_average(body: BayesianAverageIn):
    """Rank rated items, e.g. reviews, by a Bayesian average rating."""
    return ranking.bayesian_average([i.model_dump() for i in body.items], body.prior_weight)
