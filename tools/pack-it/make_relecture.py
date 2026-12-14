"""Génère docs/RELECTURE.md : tout le contenu rédigé (non relu) des packs. Usage : python3 -I tools/pack-it/make_relecture.py"""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[2]
out = ["# À relire — contenu pédagogique rédigé par Claude\n",
       "Tout ce qui suit a été rédigé sans relecture humaine (`reviewed:false`). À vérifier, idéalement par une personne qui connaît la langue. "
       "Pour corriger : modifier `tools/pack-it/langs/<langue>/` (`content.json`, `chapters.json`, `placement.json` via `make_placement.py`, `glosses.json`) "
       "puis relancer `python -I tools/pack-it/build_pack.py --lang <langue> --words 330 --sentences 650`.\n"]
for lang in ("it", "en"):
    d = json.loads((root / "packs" / f"{lang}.pack.json").read_text())
    out.append(f"\n---\n# {d['meta']['name']}\n")
    out.append("## Parcours (chapitres)\n")
    for i, c in enumerate(d["chapters"], 1):
        steps = ", ".join(f"{s['type']}:{s['ref']}" for s in c["steps"]) or "—"
        out.append(f"{i}. **{c['title']}** — {c['summary']} ({len(c['wordIds'])} mots ; étapes : {steps})")
    out.append("\n## Leçons\n")
    for l in d["lessons"]:
        out.append(f"### {l['title']}\n")
        for b in l["blocks"]:
            out.append(f"- {b['text']}" + (f" — *{b['ex']}*" if b.get("ex") else ""))
    out.append("\n## Grammaire\n")
    for g in d["grammarNotes"]:
        out.append(f"### {g['title']}\n{g['body']}\n")
    out.append("## Faux amis\n")
    for f in d["falseFriends"]:
        out.append(f"- **{f['target']}** — {f['pitfallFr']}")
    out.append("\n## Dialogues d'écoute\n")
    for x in d["listening"]:
        out.append(f"### {x['title']}")
        for l in x["lines"]:
            out.append(f"- {l['text']} — {l['fr']}")
        out.append("")
    out.append("## Quiz de niveau (la bonne réponse est marquée ✔)\n")
    for q in d["placement"]:
        ch = " · ".join(("✔ " if i == q["answer"] else "") + c for i, c in enumerate(q["choices"]))
        out.append(f"- [{q['level']} {q['type']}] {q['text']} → {ch}")
    out.append(f"\n## Gloses des {len(d['words'])} mots\nDans `tools/pack-it/langs/{lang}/glosses.json` (un sens principal par mot ; à compléter si plusieurs sens courants).\n")
out.append("## Phrases\nLes phrases viennent de Tatoeba (traductions par des bénévoles, qualité variable). Signaler toute phrase bizarre : elle pourra être exclue via `overrides.json`.\n")
(root / "docs" / "RELECTURE.md").write_text("\n".join(out) + "\n")
print("ok")
