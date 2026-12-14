"""Chargement des sources : liste de fréquence et phrases Tatoeba."""
import bz2
import re
from collections import Counter
from dataclasses import dataclass

from .text import lemma_of

FORM_RE = re.compile(r"^[a-zàèéìòóùç']+$")

@dataclass
class Candidate:
    id: int
    text: str
    fr: str
    author: str | None
    n_tokens: int
    lemmas: list[str]

def lemma_ranks(freq_path: str) -> dict[str, int]:
    """Rang (1 = le plus fréquent) de chaque lemme, en agrégeant les fréquences des formes."""
    counts: Counter[str] = Counter()
    with open(freq_path, encoding="utf-8") as f:
        for line in f:
            parts = line.split()
            if len(parts) != 2 or not FORM_RE.match(parts[0]):
                continue
            lem = lemma_of(parts[0])
            if lem:
                counts[lem] += int(parts[1])
    ordered = [lem for lem, _ in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))]
    return {lem: i + 1 for i, lem in enumerate(ordered)}

def load_links(path: str) -> dict[int, list[int]]:
    links: dict[int, list[int]] = {}
    with bz2.open(path, "rt", encoding="utf-8") as f:
        for line in f:
            a, b = line.rstrip("\n").split("\t")[:2]
            links.setdefault(int(a), []).append(int(b))
    return links

def load_sentences(path: str, wanted: set[int], detailed: bool) -> dict[int, tuple[str, str | None]]:
    """id → (texte, auteur). Ne garde que les identifiants demandés (les fichiers sont gros)."""
    out: dict[int, tuple[str, str | None]] = {}
    with bz2.open(path, "rt", encoding="utf-8") as f:
        for line in f:
            cols = line.rstrip("\n").split("\t")
            sid = int(cols[0])
            if sid not in wanted:
                continue
            author = cols[3] if detailed and len(cols) > 3 and cols[3] != "\\N" else None
            out[sid] = (cols[2], author)
    return out
