"""Tokenisation et lemmatisation de l'anglais (même interface que text.py)."""
import re

from simplemma import is_known, lemmatize

TOKEN_RE = re.compile(r"[a-z]+(?:'[a-z]+)?")

# Contractions développées en mots de vocabulaire ; « 's » vaut « be » (possessifs rares dans les phrases courtes).
CONTRACTIONS = {
    "i'm": ["i", "be"], "you're": ["you", "be"], "he's": ["he", "be"], "she's": ["she", "be"], "it's": ["it", "be"],
    "we're": ["we", "be"], "they're": ["they", "be"], "that's": ["that", "be"], "what's": ["what", "be"],
    "there's": ["there", "be"], "here's": ["here", "be"], "who's": ["who", "be"], "where's": ["where", "be"],
    "let's": ["let", "we"], "i'll": ["i", "will"], "you'll": ["you", "will"], "he'll": ["he", "will"],
    "she'll": ["she", "will"], "we'll": ["we", "will"], "they'll": ["they", "will"], "it'll": ["it", "will"],
    "i've": ["i", "have"], "you've": ["you", "have"], "we've": ["we", "have"], "they've": ["they", "have"],
    "i'd": ["i", "would"], "you'd": ["you", "would"], "he'd": ["he", "would"], "we'd": ["we", "would"],
    "don't": ["do", "not"], "doesn't": ["do", "not"], "didn't": ["do", "not"], "can't": ["can", "not"],
    "won't": ["will", "not"], "isn't": ["be", "not"], "aren't": ["be", "not"], "wasn't": ["be", "not"],
    "weren't": ["be", "not"], "haven't": ["have", "not"], "hasn't": ["have", "not"], "couldn't": ["could", "not"],
    "wouldn't": ["would", "not"], "shouldn't": ["should", "not"], "ain't": ["be", "not"],
}
ARTICLES = {"a": "a", "an": "a"}
EXTRA_KNOWN = {"yes", "no", "hello", "hi", "please", "sorry", "thanks", "okay", "mom", "dad", "mum", "wow"}
FORM_OVERRIDES = {"am": "be", "'m": "be", "gonna": None, "wanna": None, "gotta": None, "better": "good",
                  "best": "good", "worse": "bad", "worst": "bad", "us": "we", "me": "i", "him": "he", "her": "she",
                  "them": "they", "my": "my", "your": "your"}
INTERJECTIONS = {"oh", "ah", "uh", "um", "hmm", "huh", "ooh", "aah", "hey", "yeah", "yep", "nope", "ok", "okay", "wow"}
# Fragments issus du découpage des contractions dans la liste de fréquence.
FRAGMENTS = {"gan", "haven", "won", "don", "didn", "doesn", "isn", "wasn", "aren", "weren", "couldn", "wouldn", "shouldn", "hasn", "ll", "ve", "re", "mustn", "needn", "ain", "gotta", "cannot"}
# Prénoms très fréquents dans Tatoeba : phrases écartées.
NAMES = {"tom", "mary", "john", "alice", "bob", "boston", "australia", "japan", "tokyo", "french", "english",
         "german", "japanese", "chinese", "american", "canada", "canadian", "mr", "mrs", "ms"}

def tokens(sentence: str) -> list[str]:
    return TOKEN_RE.findall(sentence.lower().replace("’", "'"))

def lemmas_of_token(form: str) -> list[str] | None:
    f = form.lower()
    if f in NAMES or f in INTERJECTIONS or f in FRAGMENTS:
        return None
    if f in CONTRACTIONS:
        return CONTRACTIONS[f]
    if "'" in f:
        return None
    if f in FORM_OVERRIDES:
        v = FORM_OVERRIDES[f]
        return [v] if v else None
    if f in ARTICLES:
        return [ARTICLES[f]]
    if f in EXTRA_KNOWN:
        return [f]
    if len(f) == 1 and f not in {"i"}:
        return None
    if not is_known(f, lang="en"):
        return None
    lem = lemmatize(f, lang="en").lower()
    return None if lem in FRAGMENTS else [lem]
