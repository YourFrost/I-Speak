"""Assemble le pack JSON à partir des sources, des gloses rédigées à la main et des étiquettes."""
import json
import re
from pathlib import Path

from .corpus import Candidate, lemma_ranks, load_links, load_sentences
from .select import Selection, select
from .text import lemmas_of_sentence, tokens

# Mots à ne pas proposer à une apprenante (vulgarités, sujets durs) ; liste volontairement courte.
BLACKLIST = {"merda", "cazzo", "puttana", "troia", "stronzo", "stronza", "fottere", "uccidere", "morto", "morire",
             "sesso", "stupro", "suicidio", "bastardo", "coglione", "porco", "ammazzare", "guerra", "droga", "sangue", "diavolo", "morta", "ammazzare", "sparare", "agente"}
LEVELS = [(300, "A1"), (800, "A2"), (10**9, "B1")]

def level_for_rank(rank: int) -> str:
    return next(lv for limit, lv in LEVELS if rank <= limit)

def build_candidates(data: Path) -> list[Candidate]:
    links = load_links(str(data / "ita-fra_links.tsv.bz2"))
    ita = load_sentences(str(data / "ita_sentences_detailed.tsv.bz2"), set(links), detailed=True)
    fr_ids = {f for i in ita for f in links[i]}
    fra = load_sentences(str(data / "fra_sentences.tsv.bz2"), fr_ids, detailed=False)
    out: list[Candidate] = []
    for sid, (text, author) in ita.items():
        toks = tokens(text)
        if not 2 <= len(toks) <= 10 or re.search(r"\d", text) or set(toks) & BLACKLIST:
            continue
        lemmas = lemmas_of_sentence(text)
        if not lemmas or set(lemmas) & BLACKLIST:
            continue
        frs = [fra[f][0] for f in links[sid] if f in fra]
        if not frs:
            continue
        fr = min(frs, key=lambda t: abs(len(t) - len(text)))  # la traduction la plus proche en longueur
        out.append(Candidate(sid, text, fr, author, len(toks), lemmas))
    # dédoublonnage sur le texte normalisé
    seen: set[str] = set()
    uniq = []
    for c in sorted(out, key=lambda c: (c.author is None, c.id)):
        key = " ".join(tokens(c.text))
        if key not in seen:
            seen.add(key)
            uniq.append(c)
    return uniq

def run_selection(data: Path, n_words: int, n_sentences: int) -> tuple[Selection, dict[str, int]]:
    ranks = lemma_ranks(str(data / "it_50k.txt"))
    cands = build_candidates(data)
    return select(cands, ranks, n_words, n_sentences), ranks

def assemble(sel: Selection, ranks: dict[str, int], glosses: dict[str, str], theme_map: dict, themes: list,
             pack_version: str, attributions: list) -> dict:
    missing = [w for w in sel.vocab if w not in glosses]
    if missing:
        raise SystemExit(f"Gloses manquantes ({len(missing)}) : {', '.join(missing)}")
    lemma_theme = {l: t for t, ls in theme_map.items() for l in ls}
    words = []
    for w in sel.vocab:
        r = ranks[w]
        words.append({"id": f"w{r}", "lemma": w, "rank": r, "themes": [lemma_theme.get(w, "base")],
                      "level": level_for_rank(r), "gloss": glosses[w]})
    by_lemma = {w["lemma"]: w for w in words}
    sentences = []
    for n, c in enumerate(sel.sentences, 1):
        ws = [by_lemma[l] for l in c.lemmas]
        th = sorted({t for w in ws for t in w["themes"] if t != "base"}) or ["base"]
        lv = max((w["level"] for w in ws), default="A1")
        sentences.append({"id": f"s{n}", "text": c.text, "fr": c.fr, "wordIds": [w["id"] for w in ws],
                          "level": lv, "themes": th, "sourceId": f"tatoeba:{c.id}"})
    return {
        "formatVersion": 1, "packVersion": pack_version,
        "meta": {"lang": "it", "name": "Italien", "nativeName": "Italiano", "ttsLocale": "it-IT",
                 "script": "latin", "sourceLang": "fr", "attributions": attributions},
        "themes": themes, "words": words, "sentences": sentences,
    }
