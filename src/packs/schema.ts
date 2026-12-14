/** Format de pack (indépendant de la langue). Voir le plan : formatVersion + packVersion. */
export const SUPPORTED_FORMAT_VERSION = 1;

export interface PackMeta {
  lang: string;
  name: string;
  nativeName: string;
  /** Locale de synthèse vocale, ex. « it-IT ». */
  ttsLocale: string;
  script: string;
  sourceLang: string;
  attributions?: { source: string; license: string; url?: string }[];
}

export interface PackTheme {
  id: string;
  label: string;
  /** Objectifs d'apprentissage (voyage, conversation, lecture, travail) pour lesquels ce thème est prioritaire. */
  goals?: string[];
}

export interface PackWord {
  id: string;
  lemma: string;
  rank: number;
  pos?: string;
  themes: string[];
  level: string;
  gloss: string;
}

export interface PackSentence {
  id: string;
  text: string;
  fr: string;
  wordIds: string[];
  level: string;
  themes: string[];
  sourceId?: string;
}

/** Contenu rédigé : `reviewed:false` tant qu'une personne n'a pas relu (affiché « à relire »). */
export interface PackGrammarNote {
  id: string;
  title: string;
  body: string;
  reviewed?: boolean;
}
export interface PackFalseFriend {
  id: string;
  /** Mot de la langue cible : l'encart s'affiche quand une phrase le contient. */
  target: string;
  pitfallFr: string;
  reviewed?: boolean;
}
export interface PackLesson {
  id: string;
  title: string;
  blocks: { text: string; ex?: string; fr?: string }[];
  reviewed?: boolean;
}
export interface PackDialogue {
  id: string;
  title: string;
  lines: { text: string; fr: string }[];
  reviewed?: boolean;
}

export interface PackChapterStep {
  type: 'lesson' | 'grammar' | 'dialogue';
  /** Id d'une leçon, d'une note de grammaire ou d'un dialogue du même pack. */
  ref: string;
}
/** Un chapitre = un bloc de mots (par fréquence) + des leçons, notes et dialogues associés. */
export interface PackChapter {
  id: string;
  title: string;
  summary: string;
  level: string;
  /** Objectifs pour lesquels ce chapitre est particulièrement conseillé. */
  goals?: string[];
  wordIds: string[];
  steps: PackChapterStep[];
}

export interface PackPlacementItem {
  id: string;
  type: 'vocab' | 'grammar' | 'reading' | 'listening';
  level: 'A1' | 'A2' | 'B1' | 'B2';
  /** Énoncé en français ou consigne. */
  prompt: string;
  /** Texte en langue cible (mot, phrase à trous « ___ », phrase lue ou écoutée). */
  text: string;
  choices: string[];
  /** Index de la bonne réponse dans `choices`. */
  answer: number;
  reviewed?: boolean;
}

export interface Pack {
  formatVersion: number;
  packVersion: string;
  meta: PackMeta;
  themes: PackTheme[];
  words: PackWord[];
  sentences: PackSentence[];
  grammarNotes?: PackGrammarNote[];
  falseFriends?: PackFalseFriend[];
  lessons?: PackLesson[];
  listening?: PackDialogue[];
  chapters?: PackChapter[];
  placement?: PackPlacementItem[];
  /** Modules optionnels (ex. alphabet) : ignorés par le moteur v1 mais conservés. */
  modules?: Record<string, unknown>;
}
