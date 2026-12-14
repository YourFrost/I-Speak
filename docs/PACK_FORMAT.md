# Format de pack de langue (formatVersion 1)

Un pack est un fichier JSON : le moteur ne contient rien de spécifique à une langue.

```jsonc
{
  "formatVersion": 1,
  "packVersion": "0.2.0",
  "meta": {
    "lang": "it",
    "name": "Italien",
    "nativeName": "Italiano",
    "ttsLocale": "it-IT",
    "script": "latin",
    "sourceLang": "fr",
    "attributions": [{ "source": "…", "license": "CC BY 2.0 FR", "url": "…" }],
  },
  "themes": [{ "id": "voyage", "label": "Voyage", "goals": ["voyage", "conversation"] }],
  "words": [
    {
      "id": "w12",
      "lemma": "essere",
      "rank": 2,
      "themes": ["base"],
      "level": "A1",
      "gloss": "être",
    },
  ],
  "sentences": [
    {
      "id": "s1",
      "text": "Dove sei?",
      "fr": "Où es-tu ?",
      "wordIds": ["w9", "w2"],
      "level": "A1",
      "themes": ["base"],
      "sourceId": "tatoeba:123",
    },
  ],

  // facultatifs
  "grammarNotes": [{ "id": "…", "title": "…", "body": "…", "reviewed": false }],
  "falseFriends": [{ "id": "…", "target": "camera", "pitfallFr": "…", "reviewed": false }],
  "lessons": [
    {
      "id": "…",
      "title": "…",
      "blocks": [{ "text": "…", "ex": "…", "fr": "…" }],
      "reviewed": false,
    },
  ],
  "listening": [
    { "id": "…", "title": "…", "lines": [{ "text": "…", "fr": "…" }], "reviewed": false },
  ],
  "modules": {},
}
```

Règles : ids uniques ; `wordIds`/`themes` doivent exister ; `rank` = rang de fréquence (1 = le plus fréquent), il pilote l'ordre
d'introduction ; objectifs reconnus dans `goals` : `voyage`, `conversation`, `lecture`, `travail`. `reviewed:false` affiche
un badge « à relire ». Un faux ami s'affiche après un exercice quand la phrase contient son `target`.

Mise à jour : réinstaller un pack de même `lang` remplace le contenu mais conserve la progression (les cartes sont rattachées aux ids de phrases : ne pas réutiliser un id pour une autre phrase).
`modules` est réservé (ex. alphabet pour des écritures non latines) et ignoré par le moteur v1.
