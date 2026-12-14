"""Assemble le pack JSON à partir des sources, des gloses rédigées à la main et des étiquettes."""
import json
import re
from pathlib import Path

from .corpus import Candidate, lemma_ranks, load_links, load_sentences
from .select import Selection, select
from .lang import LangSpec

def level_for_rank(rank: int, spec: LangSpec) -> str:
    return next(lv for limit, lv in spec.ranges if rank <= limit)

def sentence_lemmas(spec: LangSpec, text: str) -> list[str] | None:
    """Lemmes (sans doublon, dans l'ordre) ; None si un mot est inconnu."""
    out: list[str] = []
    for t in spec.mod.tokens(text):
        lems = spec.mod.lemmas_of_token(t)
        if lems is None:
            return None
        for l in lems:
            if l not in out:
                out.append(l)
    return out

def build_candidates(data: Path, spec: LangSpec) -> list[Candidate]:
    links = load_links(str(data / f"{spec.tatoeba}-fra_links.tsv.bz2"))
    ita = load_sentences(str(data / f"{spec.tatoeba}_sentences_detailed.tsv.bz2"), set(links), detailed=True)
    fr_ids = {f for i in ita for f in links[i]}
    fra = load_sentences(str(data / "fra_sentences.tsv.bz2"), fr_ids, detailed=False)
    out: list[Candidate] = []
    for sid, (text, author) in ita.items():
        toks = spec.mod.tokens(text)
        if not 2 <= len(toks) <= 10 or re.search(r"\d", text) or set(toks) & spec.blacklist:
            continue
        lemmas = sentence_lemmas(spec, text)
        if not lemmas or set(lemmas) & spec.blacklist:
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
        key = " ".join(spec.mod.tokens(c.text))
        if key not in seen:
            seen.add(key)
            uniq.append(c)
    return uniq

def run_selection(data: Path, spec: LangSpec, n_words: int, n_sentences: int) -> tuple[Selection, dict[str, int]]:
    ranks = lemma_ranks(str(data / spec.freq_file), spec)
    cands = build_candidates(data, spec)
    return select(cands, ranks, n_words, n_sentences), ranks

def make_chapters(words: list[dict], defs: list | None) -> list[dict]:
    """Répartit les mots (triés par rang) en blocs contigus proportionnels au poids de chaque chapitre."""
    if not defs:
        return []
    ordered = sorted(words, key=lambda w: w["rank"])
    total_w = sum(d["weight"] for d in defs)
    out, start, acc = [], 0, 0.0
    for i, d in enumerate(defs):
        acc += d["weight"]
        end = len(ordered) if i == len(defs) - 1 else round(len(ordered) * acc / total_w)
        block = ordered[start:end]
        start = end
        level = max((w["level"] for w in block), default="A1")
        out.append({"id": d["id"], "title": d["title"], "summary": d["summary"], "level": level,
                    "goals": d.get("goals", []), "wordIds": [w["id"] for w in block], "steps": d["steps"]})
    return out

def assemble(spec: LangSpec, sel: Selection, ranks: dict[str, int], glosses: dict[str, str], theme_map: dict, themes: list,
             pack_version: str, attributions: list, chapter_defs: list | None = None) -> dict:
    missing = [w for w in sel.vocab if w not in glosses]
    if missing:
        raise SystemExit(f"Gloses manquantes ({len(missing)}) : {', '.join(missing)}")
    lemma_theme = {l: t for t, ls in theme_map.items() for l in ls}
    words = []
    for w in sel.vocab:
        r = ranks[w]
        words.append({"id": f"w{r}", "lemma": w, "rank": r, "themes": [lemma_theme.get(w, "base")],
                      "level": level_for_rank(r, spec), "gloss": glosses[w]})
    by_lemma = {w["lemma"]: w for w in words}
    sentences = []
    for n, c in enumerate(sel.sentences, 1):
        ws = [by_lemma[l] for l in c.lemmas]
        th = sorted({t for w in ws for t in w["themes"] if t != "base"}) or ["base"]
        lv = max((w["level"] for w in ws), default="A1")
        sentences.append({"id": f"s{n}", "text": c.text, "fr": c.fr, "wordIds": [w["id"] for w in ws],
                          "level": lv, "themes": th, "sourceId": f"tatoeba:{c.id}"})
    return {
        "chapters": make_chapters(words, chapter_defs),
        "formatVersion": 1, "packVersion": pack_version,
        "meta": {"lang": spec.code, "name": spec.name, "nativeName": spec.native_name, "ttsLocale": spec.tts_locale,
                 "script": "latin", "sourceLang": "fr", "attributions": attributions},
        "themes": themes, "words": words, "sentences": sentences,
    }
