"""Sélection gloutonne des phrases : chaque mot du vocabulaire apparaît dans au moins `min_cov` phrases."""
from collections import Counter
from dataclasses import dataclass, field

from .corpus import Candidate

@dataclass
class Selection:
    sentences: list[Candidate]
    vocab: list[str]  # lemmes retenus, triés par rang
    coverage: Counter = field(default_factory=Counter)
    dropped_words: list[str] = field(default_factory=list)

def select(
    cands: list[Candidate],
    ranks: dict[str, int],
    n_words: int,
    n_sentences: int,
    min_cov: int = 2,
    slack: float = 1.2,
) -> Selection:
    limit = int(n_words * slack)
    allowed = {l for l, r in ranks.items() if r <= limit}
    pool_all = [c for c in cands if c.lemmas and all(l in allowed for l in c.lemmas)]

    def score(c: Candidate):
        # Les phrases faites de mots très fréquents et courtes d'abord ; les phrases « sans auteur » après.
        return (max(ranks[l] for l in c.lemmas), c.n_tokens, c.author is None, c.id)

    pool_all.sort(key=score)
    by_word: dict[str, list[Candidate]] = {}
    for c in pool_all:
        for l in c.lemmas:
            by_word.setdefault(l, []).append(c)

    chosen: dict[int, Candidate] = {}
    cov: Counter = Counter()

    def add(c: Candidate):
        chosen[c.id] = c
        for l in c.lemmas:
            cov[l] += 1

    targets = sorted((l for l in allowed if ranks[l] <= n_words), key=ranks.get)
    for l in targets:
        for c in by_word.get(l, []):
            if cov[l] >= min_cov:
                break
            if c.id not in chosen:
                add(c)

    # Mots entrés « par accident » (rang au-delà de la cible) : on tente de les couvrir, sinon on retire
    # les phrases qui les contiennent ; boucle jusqu'à stabilité.
    dropped: list[str] = []
    changed = True
    while changed:
        changed = False
        for l in sorted((w for w in cov if 0 < cov[w] < min_cov), key=lambda w: ranks[w]):
            for c in by_word.get(l, []):
                if cov[l] >= min_cov:
                    break
                if c.id not in chosen:
                    add(c)
            if cov[l] < min_cov:
                dropped.append(l)
                for c in [c for c in chosen.values() if l in c.lemmas]:
                    del chosen[c.id]
                    for w in c.lemmas:
                        cov[w] -= 1
                changed = True
                break

    vocab_now = {w for w in cov if cov[w] >= min_cov}
    # Compléter jusqu'au nombre de phrases voulu avec des phrases n'utilisant que le vocabulaire retenu.
    if len(chosen) < n_sentences:
        for c in pool_all:
            if len(chosen) >= n_sentences:
                break
            if c.id not in chosen and all(l in vocab_now for l in c.lemmas):
                add(c)

    final = sorted(chosen.values(), key=score)
    vocab = sorted((w for w in cov if cov[w] >= min_cov), key=ranks.get)
    missing = [l for l in targets if l not in vocab_now]
    return Selection(final, vocab, Counter({w: n for w, n in cov.items() if n > 0}), sorted(set(dropped) | set(missing), key=ranks.get))
