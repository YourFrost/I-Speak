import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { isVoiceAvailable, openVoiceInstall } from '@/tts/tts';
import { Button } from './Button';
import { useTheme } from './theme';

/** Avertit quand le téléphone n'a pas de voix pour la langue et propose de l'installer. */
export function VoiceBanner({ locale, languageName }: { locale: string; languageName: string }) {
  const t = useTheme();
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    isVoiceAvailable(locale).then((ok) => setMissing(!ok));
  }, [locale]);
  if (!missing) return null;
  return (
    <View style={[s.box, { borderColor: t.warn, backgroundColor: t.card }]}>
      <Text style={{ color: t.text, fontSize: 16 }}>
        Aucune voix {languageName} sur ce téléphone : l’audio ne marchera pas. Installe les données
        vocales (une seule fois).
      </Text>
      <Button label="Installer la voix" onPress={openVoiceInstall} secondary />
    </View>
  );
}

const s = StyleSheet.create({ box: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 12 } });
