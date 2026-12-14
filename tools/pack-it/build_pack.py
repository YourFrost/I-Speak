"""Génère packs/<lang>.pack.json. Usage : python -I build_pack.py --lang it --words 330 --sentences 650 [--vocab-only]"""
import argparse
import json
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from packit.build import assemble, run_selection  # noqa: E402
from packit.lang import SPECS  # noqa: E402

def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", default="it", choices=sorted(SPECS))
    ap.add_argument("--words", type=int, default=300)
    ap.add_argument("--sentences", type=int, default=600)
    ap.add_argument("--data", default=str(HERE / "data"))
    ap.add_argument("--out", default=None)
    ap.add_argument("--vocab-only", action="store_true", help="écrit out/vocab.json (pour rédiger les gloses) et s'arrête")
    ap.add_argument("--pack-version", default="0.1.0")
    a = ap.parse_args()
    spec = SPECS[a.lang]
    ldir = HERE / "langs" / a.lang
    out_path = a.out or str(HERE.parent.parent / "packs" / f"{a.lang}.pack.json")
    data = Path(a.data)
    sel, ranks = run_selection(data, spec, a.words, a.sentences)
    outdir = HERE / "out" / a.lang
    outdir.mkdir(parents=True, exist_ok=True)
    if a.vocab_only:
        ex = {}
        for s in sel.sentences:
            for l in s.lemmas:
                ex.setdefault(l, []).append(f"{s.text} = {s.fr}")
        (outdir / "vocab.json").write_text(json.dumps(
            [{"lemma": w, "rank": ranks[w], "examples": ex.get(w, [])[:2]} for w in sel.vocab], ensure_ascii=False, indent=1))
        print(f"{len(sel.vocab)} mots, {len(sel.sentences)} phrases, retirés: {sel.dropped_words}")
        return
    glosses = json.loads((ldir / "glosses.json").read_text())
    tm = json.loads((ldir / "themes.json").read_text())
    overrides = json.loads((ldir / "overrides.json").read_text()) if (ldir / "overrides.json").exists() else {}
    for w, g in overrides.get("glosses", {}).items():
        glosses[w] = g
    attributions = [
        {"source": f"Phrases et traductions : Tatoeba (auteurs listés dans tools/pack-it/langs/{spec.code}/CREDITS.md, tatoeba.org)", "license": "CC BY 2.0 FR", "url": "https://tatoeba.org"},
        {"source": "Liste de fréquence des sous-titres : hermitdave/FrequencyWords (OpenSubtitles)", "license": "CC BY-SA 4.0", "url": "https://github.com/hermitdave/FrequencyWords"},
        {"source": "Lemmatisation : simplemma", "license": "MIT", "url": "https://github.com/adbar/simplemma"},
    ]
    pack = assemble(spec, sel, ranks, glosses, tm["lemmas"], tm["themes"], a.pack_version, attributions,
                    json.loads((ldir / "chapters.json").read_text()) if (ldir / "chapters.json").exists() else None)
    if (ldir / "placement.json").exists():
        pack["placement"] = json.loads((ldir / "placement.json").read_text())
    if (ldir / "content.json").exists():
        pack.update(json.loads((ldir / "content.json").read_text()))
    Path(out_path).write_text(json.dumps(pack, ensure_ascii=False, indent=1) + "\n")
    authors = Counter(s.author or "(anonyme)" for s in sel.sentences)
    credits = ["# Crédits des phrases (Tatoeba, CC BY 2.0 FR)\n", "Nombre de phrases par contributeur·rice :\n"]
    credits += [f"- {n} : {c}" for n, c in sorted(authors.items(), key=lambda kv: -kv[1])]
    (ldir / "CREDITS.md").write_text("\n".join(credits) + "\n")
    report = f"""# Rapport de génération
- mots : {len(pack['words'])}
- phrases : {len(pack['sentences'])}
- mots cibles non couverts (retirés) : {', '.join(sel.dropped_words) or 'aucun'}
- phrases avec auteur : {sum(1 for s in sel.sentences if s.author)} / {len(sel.sentences)}
"""
    (ldir / "REPORT.md").write_text(report)
    print(report)

if __name__ == "__main__":
    main()
