import type { Cefr } from '@/db/profiles';
import type { PackPlacementItem } from '@/packs/schema';

export const CEFR_LEVELS: Cefr[] = ['A1', 'A2', 'B1', 'B2'];
const TYPES: PackPlacementItem['type'][] = ['vocab', 'grammar', 'reading', 'listening'];

export interface QuizResult {
  cefr: Cefr;
  answered: number;
  correct: number;
  perLevel: Record<Cefr, { asked: number; correct: number }>;
}

/**
 * Quiz de niveau adaptatif : on commence à A2 ; une bonne réponse monte d'un palier, une mauvaise
 * descend. Les 4 types d'épreuves (vocabulaire, grammaire, lecture, écoute) alternent.
 * Niveau estimé = palier le plus haut réussi à ≥ 60 % sur au moins 2 questions.
 */
export class LevelQuiz {
  private level = 1;
  private asked: { item: PackPlacementItem; ok: boolean }[] = [];
  private current: PackPlacementItem | null = null;
  private readonly used = new Set<string>();

  constructor(
    private readonly items: PackPlacementItem[],
    readonly length: number,
    private readonly rand: () => number = Math.random,
  ) {}

  get questionCount(): number {
    return this.asked.length;
  }

  next(): PackPlacementItem | null {
    if (this.asked.length >= this.length) return null;
    const type = TYPES[this.asked.length % TYPES.length];
    const free = this.items.filter((i) => !this.used.has(i.id));
    // Palier courant, type prévu ; sinon palier courant ; sinon paliers voisins.
    for (let d = 0; d < CEFR_LEVELS.length; d++) {
      for (const lv of d === 0 ? [this.level] : [this.level - d, this.level + d]) {
        if (lv < 0 || lv >= CEFR_LEVELS.length) continue;
        const atLevel = free.filter((i) => i.level === CEFR_LEVELS[lv]);
        const pool = atLevel.filter((i) => i.type === type);
        const pick = pool.length ? pool : atLevel;
        if (pick.length) {
          this.current = pick[Math.floor(this.rand() * pick.length)];
          this.used.add(this.current.id);
          return this.current;
        }
      }
    }
    this.current = null;
    return null;
  }

  /** `choice` = index choisi, ou null pour « je ne sais pas ». */
  answer(choice: number | null): boolean {
    if (!this.current) return false;
    const ok = choice !== null && choice === this.current.answer;
    this.asked.push({ item: this.current, ok });
    this.level = Math.max(0, Math.min(CEFR_LEVELS.length - 1, this.level + (ok ? 1 : -1)));
    this.current = null;
    return ok;
  }

  result(): QuizResult {
    const perLevel = Object.fromEntries(
      CEFR_LEVELS.map((l) => [l, { asked: 0, correct: 0 }]),
    ) as QuizResult['perLevel'];
    for (const a of this.asked) {
      perLevel[a.item.level].asked++;
      if (a.ok) perLevel[a.item.level].correct++;
    }
    let cefr: Cefr = 'A1';
    for (const l of CEFR_LEVELS) {
      const p = perLevel[l];
      if (p.asked >= 2 && p.correct / p.asked >= 0.6) cefr = l;
    }
    return {
      cefr,
      answered: this.asked.length,
      correct: this.asked.filter((a) => a.ok).length,
      perLevel,
    };
  }
}
