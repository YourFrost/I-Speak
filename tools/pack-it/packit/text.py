"""Tokenisation et lemmatisation de l'italien (indépendantes de la source des données)."""
import re

from simplemma import is_known, lemmatize

TOKEN_RE = re.compile(r"[a-zàèéìòóùç]+")

# Articles : un seul mot de vocabulaire (« il » = le, la, les, l'…) ; « un » = un, une.
ARTICLES = {"il": "il", "lo": "il", "la": "il", "i": "il", "gli": "il", "le": "il", "l": "il",
            "un": "un", "uno": "un", "una": "un"}

# Prépositions articulées : chacune est un mot à part entière (difficulté classique pour un francophone).
CONTRACTIONS = {}
for base, forms in {
    "del": "del dello della dell dei degli delle",
    "al": "al allo alla all ai agli alle",
    "dal": "dal dallo dalla dall dai dagli dalle",
    "nel": "nel nello nella nell nei negli nelle",
    "sul": "sul sullo sulla sull sui sugli sulle",
    "col": "col coi",
}.items():
    for f in forms.split():
        CONTRACTIONS[f] = base

# Élisions (le mot avant l'apostrophe) ramenées à leur forme pleine.
ELISIONS = {"c": "ci", "dov": "dove", "com": "come", "quest": "questo", "quell": "quello", "anch": "anche",
            "cos": "cosa", "po": "poco", "m": "mi", "t": "ti", "s": "si", "v": "vi", "n": "ne", "d": "di",
            "senz": "senza", "tutt": "tutto", "nessun": "nessuno", "buon": "buono", "bell": "bello"}

# Mots courants que le dictionnaire de simplemma ne reconnaît pas comme « connus ».
EXTRA_KNOWN = {"sì", "no", "ok", "ah", "oh", "ehi", "ciao", "mamma", "papà", "grazie", "prego", "scusa", "scusi"}

# Corrections ponctuelles des erreurs de lemmatisation de simplemma.
FORM_OVERRIDES = {"detto": "dire", "detta": "dire", "dette": "dire", "detti": "dire", "vai": "andare", "va": "andare",
                  "andato": "andare", "andata": "andare", "perso": "perdere", "persa": "perdere", "ultima": "ultimo",
                  "morta": "morto", "papa": "papà"}

# Interjections : exclues (ni mots de vocabulaire, ni phrases candidates).
INTERJECTIONS = {"ok", "oh", "ehi", "ah", "eh", "uh", "ehm", "mah", "boh", "uffa", "wow"}

def lemma_of(form: str) -> str | None:
    """Lemme d'une forme minuscule, ou None si le mot est inconnu (nom propre, faute, bruit)."""
    f = form.lower().strip("'’")
    if not f:
        return None
    if f in FORM_OVERRIDES:
        return FORM_OVERRIDES[f]
    if f in INTERJECTIONS:
        return None
    if f in ARTICLES:
        return ARTICLES[f]
    if f in CONTRACTIONS:
        return CONTRACTIONS[f]
    if f in ELISIONS:
        return ELISIONS[f]
    if f in EXTRA_KNOWN:
        return f
    if len(f) == 1 and f not in {"a", "e", "o", "è"}:
        return None
    if not is_known(f, lang="it"):
        return None
    lem = lemmatize(f, lang="it").lower()
    return ARTICLES.get(lem) or CONTRACTIONS.get(lem) or lem

def tokens(sentence: str) -> list[str]:
    return TOKEN_RE.findall(sentence.lower().replace("’", "'"))

def lemmas_of_sentence(sentence: str) -> list[str] | None:
    """Lemmes (dans l'ordre, sans doublon) ; None si un mot est inconnu."""
    out: list[str] = []
    for t in tokens(sentence):
        lem = lemma_of(t)
        if lem is None:
            return None
        if lem not in out:
            out.append(lem)
    return out

def lemmas_of_token(form: str) -> list[str] | None:
    lem = lemma_of(form)
    return None if lem is None else [lem]
