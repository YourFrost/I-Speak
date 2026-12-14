"""Génère packs/it.pack.json. Usage : python -I build_pack.py --words 300 --sentences 600 [--vocab-only]"""
import argparse
import json
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from packit.build import assemble, run_selection  # noqa: E402

def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--words", type=int, default=300)
    ap.add_argument("--sentences", type=int, default=600)
    ap.add_argument("--data", default=str(HERE / "data"))
    ap.add_argument("--out", default=str(HERE.parent.parent / "packs" / "it.pack.json"))
    ap.add_argument("--vocab-only", action="store_true", help="écrit out/vocab.json (pour rédiger les gloses) et s'arrête")
    ap.add_argument("--pack-version", default="0.1.0")
    a = ap.parse_args()
    data = Path(a.data)
    sel, ranks = run_selection(data, a.words, a.sentences)
    outdir = HERE / "out"
    outdir.mkdir(exist_ok=True)
    if a.vocab_only:
        ex = {}
        for s in sel.sentences:
            for l in s.lemmas:
                ex.setdefault(l, []).append(f"{s.text} = {s.fr}")
        (outdir / "vocab.json").write_text(json.dumps(
            [{"lemma": w, "rank": ranks[w], "examples": ex.get(w, [])[:2]} for w in sel.vocab], ensure_ascii=False, indent=1))
        print(f"{len(sel.vocab)} mots, {len(sel.sentences)} phrases, retirés: {sel.dropped_words}")
        return
    glosses = json.loads((HERE / "glosses_fr.json").read_text())
    tm = json.loads((HERE / "themes_it.json").read_text())
    overrides = json.loads((HERE / "overrides.json").read_text()) if (HERE / "overrides.json").exists() else {}
    for w, g in overrides.get("glosses", {}).items():
        glosses[w] = g
    attributions = [
        {"source": "Phrases et traductions : Tatoeba (auteurs listés dans CREDITS.md du dépôt, tatoeba.org)", "license": "CC BY 2.0 FR", "url": "https://tatoeba.org"},
        {"source": "Liste de fréquence des sous-titres : hermitdave/FrequencyWords (OpenSubtitles)", "license": "CC BY-SA 4.0", "url": "https://github.com/hermitdave/FrequencyWords"},
        {"source": "Lemmatisation : simplemma", "license": "MIT", "url": "https://github.com/adbar/simplemma"},
    ]
    pack = assemble(sel, ranks, glosses, tm["lemmas"], tm["themes"], a.pack_version, attributions)
    content = json.loads((HERE / "content_it.json").read_text())
    pack.update(content)
    Path(a.out).write_text(json.dumps(pack, ensure_ascii=False, indent=1) + "\n")
    authors = Counter(s.author or "(anonyme)" for s in sel.sentences)
    credits = ["# Crédits des phrases (Tatoeba, CC BY 2.0 FR)\n", "Nombre de phrases par contributeur·rice :\n"]
    credits += [f"- {n} : {c}" for n, c in sorted(authors.items(), key=lambda kv: -kv[1])]
    (HERE / "CREDITS.md").write_text("\n".join(credits) + "\n")
    report = f"""# Rapport de génération
- mots : {len(pack['words'])}
- phrases : {len(pack['sentences'])}
- mots cibles non couverts (retirés) : {', '.join(sel.dropped_words) or 'aucun'}
- phrases avec auteur : {sum(1 for s in sel.sentences if s.author)} / {len(sel.sentences)}
"""
    (HERE / "REPORT.md").write_text(report)
    print(report)

if __name__ == "__main__":
    main()
