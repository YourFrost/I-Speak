import * as Speech from 'expo-speech';
import { Linking, Platform } from 'react-native';
import { hasVoiceFor } from './voices';

export const NORMAL_RATE = 0.9;
export const SLOW_RATE = 0.6;

export function speak(
  text: string,
  locale: string,
  opts: { slow?: boolean; onDone?: () => void } = {},
): void {
  Speech.stop();
  Speech.speak(text, {
    language: locale,
    rate: opts.slow ? SLOW_RATE : NORMAL_RATE,
    onDone: opts.onDone,
    onStopped: opts.onDone,
    onError: opts.onDone,
  });
}

/** Lit des phrases les unes après les autres ; `onDone` quand la dernière est finie ou interrompue. */
export function speakAll(texts: string[], locale: string, onDone?: () => void): void {
  Speech.stop();
  const next = (i: number) => {
    if (i >= texts.length) return onDone?.();
    Speech.speak(texts[i], {
      language: locale,
      rate: NORMAL_RATE,
      onDone: () => {
        setTimeout(() => next(i + 1), 600);
      },
      onError: () => onDone?.(),
    });
  };
  next(0);
}

export function stopSpeaking(): void {
  Speech.stop();
}

export async function isVoiceAvailable(locale: string): Promise<boolean> {
  try {
    return hasVoiceFor(await Speech.getAvailableVoicesAsync(), locale);
  } catch {
    return true; // en cas de doute on ne bloque pas
  }
}

/** Seul Android sait ouvrir l'installation des données vocales (le navigateur utilise les voix du système). */
export const canInstallVoice = Platform.OS === 'android';

/** Ouvre l'installation des données vocales d'Android, sinon les réglages. */
export async function openVoiceInstall(): Promise<void> {
  if (!canInstallVoice) return;
  try {
    await Linking.sendIntent('android.speech.tts.engine.INSTALL_TTS_DATA');
  } catch {
    await Linking.openSettings();
  }
}
