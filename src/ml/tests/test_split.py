import pandas as pd

from alayaq_ml.data import assign_groups, check_leakage, clean_and_dedup, make_splits


def _toy():
    rows = []
    for i in range(60):
        word = "".join(chr(ord("а") + (i * k) % 32) for k in (3, 5, 7, 11, 13, 17))
        rows.append({"text": f"сообщение {word} {word[::-1]}", "label": i % 2, "lang": "ru",
                     "group": f"article{i // 6}" if i < 30 else None, "synthetic": False})
    rows.append({"text": "учебный пример для обучения", "label": 0, "lang": "ru", "group": None, "synthetic": True})
    return clean_and_dedup(pd.DataFrame(rows))


def test_same_article_and_lookalike_texts_share_a_group():
    df = clean_and_dedup(pd.DataFrame({
        "text": ["Срочно переведите деньги на безопасный счет", "Cpoчнo пepeвeдитe дeньги нa бeзoпacный cчeт!",
                 "Завтра контрольная по физике", "Купи молоко", "Ваша карта закрыта"],
        "label": [1, 1, 0, 0, 1], "group": [None, None, "a", "a", None]}))
    g = assign_groups(df)
    assert g[0] == g[1]            # same words, Latin look-alike letters
    assert g[2] == g[3]            # same value in the group column
    assert len(set(g)) == 3


def test_groups_never_cross_splits_and_synthetic_is_train_only():
    train, val, test = make_splits(_toy())
    check_leakage(train, val, test)
    assert len(val) and len(test)
    assert not val["synthetic"].any() and not test["synthetic"].any()
    assert train["synthetic"].any()
