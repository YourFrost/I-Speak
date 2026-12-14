import sys, unittest
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from packit.corpus import Candidate
from packit.select import select
from packit.text import lemma_of, lemmas_of_sentence, tokens

def cand(i, lemmas, author="x"):
    if isinstance(lemmas, str):
        lemmas = lemmas.split()
    return Candidate(i, " ".join(lemmas), "fr", author, len(lemmas), list(lemmas))

RANKS = {w: i + 1 for i, w in enumerate("a b c d e f g h i j".split())}

class SelectTest(unittest.TestCase):
    def test_chaque_mot_cible_est_couvert_deux_fois(self):
        cands = [cand(1, "a"), cand(2, "a b"), cand(3, "b c"), cand(4, "c d"), cand(5, "a d"), cand(6, "c"), cand(7, "d")]
        sel = select(cands, RANKS, n_words=4, n_sentences=3)
        for w in "abcd":
            self.assertGreaterEqual(sel.coverage[w], 2, w)
        self.assertEqual(sel.dropped_words, [])

    def test_mot_impossible_a_couvrir_est_retire_avec_ses_phrases(self):
        cands = [cand(1, "a"), cand(2, "a b"), cand(3, "b"), cand(4, "a c")]  # c n'apparaît qu'une fois
        sel = select(cands, RANKS, n_words=3, n_sentences=0)
        self.assertIn("c", sel.dropped_words)
        self.assertNotIn("c", sel.vocab)
        self.assertTrue(all("c" not in s.lemmas for s in sel.sentences))

    def test_phrases_ordonnees_par_difficulte_et_completees_jusqu_a_la_cible(self):
        cands = [cand(i, ["a"]) for i in range(1, 6)] + [cand(10, "a b"), cand(11, "b")]
        sel = select(cands, RANKS, n_words=2, n_sentences=5)
        self.assertEqual(len(sel.sentences), 5)
        ranks = [max(RANKS[l] for l in s.lemmas) for s in sel.sentences]
        self.assertEqual(ranks, sorted(ranks))

    def test_n_utilise_que_les_mots_du_vocabulaire_candidat(self):
        cands = [cand(1, "a"), cand(2, "a"), cand(3, "a j")]  # j hors limite (rang 10 > 1.2×2)
        sel = select(cands, RANKS, n_words=2, n_sentences=10)
        self.assertTrue(all("j" not in s.lemmas for s in sel.sentences))

class TextTest(unittest.TestCase):
    def test_articles_contractions_elisions(self):
        self.assertEqual(lemma_of("gli"), "il")
        self.assertEqual(lemma_of("una"), "un")
        self.assertEqual(lemma_of("nella"), "nel")
        self.assertEqual(lemma_of("dell"), "del")
        self.assertEqual(lemma_of("dov"), "dove")
        self.assertEqual(lemma_of("sono"), "essere")
        self.assertEqual(lemma_of("detto"), "dire")

    def test_inconnus_et_interjections_rejetes(self):
        self.assertIsNone(lemma_of("tom"))
        self.assertIsNone(lemma_of("oh"))
        self.assertIsNone(lemmas_of_sentence("Tom mangia la pizza"))

    def test_phrase_avec_apostrophes(self):
        self.assertEqual(tokens("Dov’è l'acqua?"), ["dov", "è", "l", "acqua"])
        self.assertEqual(lemmas_of_sentence("Dov’è l'acqua?"), ["dove", "essere", "il", "acqua"])

if __name__ == "__main__":
    unittest.main()
