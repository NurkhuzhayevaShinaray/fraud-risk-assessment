import numpy as np

from scripts.compare_stt import normalize_for_wer, score_pairs
from scripts.train_baselines import metrics


def test_wer_cer_perfect_and_imperfect():
    assert score_pairs(["Привет, мир!"], ["привет мир"]) == {"wer": 0.0, "cer": 0.0}
    r = score_pairs(["один два три четыре"], ["один два три"])
    assert r["wer"] == 0.25


def test_normalize_for_wer():
    assert normalize_for_wer("Ёлка,  Қала!") == "елка қала"


def test_metrics_counts_and_single_class():
    m = metrics([1, 1, 0, 0], np.array([0.9, 0.2, 0.1, 0.6]), 0.5)
    assert (m["false_positives"], m["false_negatives"]) == (1, 1)
    assert m["precision"] == 0.5 and m["recall"] == 0.5
    one = metrics([1, 1], np.array([0.9, 0.2]), 0.5)
    assert one["roc_auc"] is None
