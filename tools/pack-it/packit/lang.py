"""Paramètres propres à chaque langue : sources de données et module de texte."""
import re
from dataclasses import dataclass
from types import ModuleType

from . import text, text_en

@dataclass(frozen=True)
class LangSpec:
    code: str
    name: str
    native_name: str
    tts_locale: str
    tatoeba: str          # code ISO 639-3 Tatoeba
    freq_file: str
    form_re: re.Pattern
    mod: ModuleType
    blacklist: frozenset
    ranges: tuple         # (limite de rang, niveau)

IT_BLACKLIST = frozenset({"merda", "cazzo", "puttana", "troia", "stronzo", "stronza", "fottere", "uccidere", "morto",
    "morire", "sesso", "stupro", "suicidio", "bastardo", "coglione", "porco", "ammazzare", "guerra", "droga",
    "sangue", "diavolo", "morta", "sparare", "agente"})
EN_BLACKLIST = frozenset({"fuck", "fucking", "shit", "bitch", "asshole", "dick", "cock", "pussy", "whore", "slut",
    "bastard", "kill", "killed", "die", "died", "dead", "death", "murder", "rape", "suicide", "sex", "porn",
    "drug", "drugs", "blood", "devil", "damn", "hell", "gun", "shoot", "war", "terrorist", "god", "jesus"})

SPECS = {
    "it": LangSpec("it", "Italien", "Italiano", "it-IT", "ita", "it_50k.txt", re.compile(r"^[a-zàèéìòóùç']+$"),
                   text, IT_BLACKLIST, ((300, "A1"), (800, "A2"), (10**9, "B1"))),
    "en": LangSpec("en", "Anglais", "English", "en-GB", "eng", "en_50k.txt", re.compile(r"^[a-z']+$"),
                   text_en, EN_BLACKLIST, ((300, "A1"), (800, "A2"), (10**9, "B1"))),
}
