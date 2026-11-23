/** Vrai si la liste de voix contient une voix de la langue de `locale` (« it-IT », « ita-ITA »…). */
export function hasVoiceFor(voices: { language: string }[], locale: string): boolean {
  const lang = locale.slice(0, 2).toLowerCase();
  return voices.some((v) => v.language.toLowerCase().replace('_', '-').startsWith(lang));
}
