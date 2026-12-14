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
  /** Modules optionnels (ex. alphabet) : ignorés par le moteur v1 mais conservés. */
  modules?: Record<string, unknown>;
}
