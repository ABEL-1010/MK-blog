import math

import numpy as np
import pytest
from scipy import stats

from app.services import descriptive, inference, ranking
from app.services.errors import StatsError


class TestDescribe:
    def test_basic_summary(self):
        result = descriptive.describe([2, 4, 4, 4, 5, 5, 7, 9])
        assert result["n"] == 8
        assert result["mean"] == pytest.approx(5.0)
        assert result["median"] == pytest.approx(4.5)
        assert result["mode"] == [4.0]
        assert result["variance"] == pytest.approx(np.var([2, 4, 4, 4, 5, 5, 7, 9], ddof=1))
        assert result["range"] == pytest.approx(7.0)

    def test_single_value_has_no_spread(self):
        result = descriptive.describe([3])
        assert result["variance"] is None
        assert result["std"] is None
        assert result["skewness"] is None

    def test_constant_sample_has_no_shape(self):
        result = descriptive.describe([5, 5, 5, 5])
        assert result["std"] == 0
        assert result["skewness"] is None
        assert result["cv"] is None

    def test_outlier_detected(self):
        result = descriptive.describe([10, 11, 12, 11, 10, 12, 100])
        assert result["outliers"] == [100.0]

    def test_rejects_empty(self):
        with pytest.raises(StatsError):
            descriptive.describe([])

    def test_z_scores_have_mean_zero_std_one(self):
        z = descriptive.z_scores([1, 2, 3, 4, 5])
        assert np.mean(z) == pytest.approx(0)
        assert np.std(z) == pytest.approx(1)

    def test_z_scores_constant(self):
        assert descriptive.z_scores([7, 7, 7]) == [0.0, 0.0, 0.0]


class TestConfidenceIntervals:
    def test_mean_ci_matches_scipy(self):
        data = [12.1, 11.8, 12.4, 12.0, 11.9, 12.3]
        result = inference.mean_ci(data, 0.95)
        lower, upper = stats.t.interval(
            0.95, df=len(data) - 1, loc=np.mean(data), scale=stats.sem(data)
        )
        assert result["lower"] == pytest.approx(lower)
        assert result["upper"] == pytest.approx(upper)

    def test_mean_ci_needs_two_values(self):
        with pytest.raises(StatsError):
            inference.mean_ci([1.0])

    def test_wilson_known_value(self):
        # 8 successes in 10 trials, 95%: (0.4902, 0.9433)
        lower, upper = inference.wilson_interval(8, 10, 0.95)
        assert lower == pytest.approx(0.4902, abs=1e-4)
        assert upper == pytest.approx(0.9433, abs=1e-4)

    def test_wilson_rejects_impossible_counts(self):
        with pytest.raises(StatsError):
            inference.wilson_interval(3, 2)
        with pytest.raises(StatsError):
            inference.wilson_interval(-1, 2)

    def test_wilson_stays_in_unit_interval(self):
        lower, upper = inference.wilson_interval(0, 5)
        assert lower == 0.0
        assert 0 < upper < 1


class TestHypothesisTests:
    def test_two_proportion_known_value(self):
        result = inference.two_proportion_z_test(45, 100, 30, 100)
        assert result["statistic"] == pytest.approx(2.1909, abs=1e-3)
        assert result["reject_null"] is True

    def test_two_proportion_degenerate(self):
        result = inference.two_proportion_z_test(10, 10, 20, 20)
        assert result["p_value"] == 1.0
        assert result["reject_null"] is False

    def test_welch_matches_scipy(self):
        a, b = [5.1, 4.9, 5.6, 5.8, 6.0], [4.2, 4.4, 4.0, 4.8, 4.1]
        result = inference.two_sample_t_test(a, b)
        expected = stats.ttest_ind(a, b, equal_var=False)
        assert result["p_value"] == pytest.approx(expected.pvalue)
        assert result["test"] == "Welch t-test"

    def test_poisson_equal_rates_not_rejected(self):
        result = inference.poisson_rate_test(100, 7, 98, 7)
        assert result["reject_null"] is False
        assert result["effect"] == pytest.approx(100 / 98)

    def test_poisson_clear_increase(self):
        result = inference.poisson_rate_test(200, 7, 100, 7, alternative="greater")
        assert result["reject_null"] is True

    def test_poisson_zero_events(self):
        with pytest.raises(StatsError):
            inference.poisson_rate_test(0, 7, 0, 7)


class TestRanking:
    def test_consistent_author_beats_lucky_one(self):
        authors = [
            {"id": "lucky", "articles": 1, "views": 2, "saves": 2, "comments": 0},
            {"id": "steady", "articles": 12, "views": 3000, "saves": 400, "comments": 90},
            {"id": "new", "articles": 2, "views": 80, "saves": 5, "comments": 3},
        ]
        weights = {"articles": 0.4, "views": 0.2, "save_rate": 0.25, "comments": 0.15}
        result = ranking.rank_authors(authors, weights)
        assert [r["id"] for r in result][0] == "steady"
        assert [r["rank"] for r in result] == [1, 2, 3]

    def test_saves_above_views_are_capped(self):
        authors = [
            {"id": "more-saves", "articles": 2, "views": 2, "saves": 3, "comments": 0},
            {"id": "normal", "articles": 1, "views": 10, "saves": 1, "comments": 0},
        ]
        weights = {"articles": 0.4, "views": 0.2, "save_rate": 0.25, "comments": 0.15}
        result = ranking.rank_authors(authors, weights)
        capped = next(r for r in result if r["id"] == "more-saves")
        assert capped["save_rate"] == 1.0
        assert capped["save_rate_lower"] == pytest.approx(inference.wilson_interval(2, 2)[0])

    def test_bayesian_average_shrinks_small_samples(self):
        items = [
            {"id": "one-five-star", "ratings": [5]},
            {"id": "many-good", "ratings": [5, 4, 5, 4, 5, 5, 4, 5, 4, 5]},
            {"id": "bad", "ratings": [1, 2, 1, 2]},
        ]
        result = ranking.bayesian_average(items)
        assert result[0]["id"] == "many-good"
        single = next(r for r in result if r["id"] == "one-five-star")
        assert single["bayesian_mean"] < 5
        assert not math.isnan(single["bayesian_mean"])
