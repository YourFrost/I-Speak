import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { bootstrap, loadActive, type AppContext } from '@/bootstrap';
import { countDue } from '@/db/cards';
import { countLearningWords, countRetainedWords } from '@/engine/progress/retained';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { useTheme } from '@/ui/theme';
import { VoiceBanner } from '@/ui/VoiceBanner';

export default function Home() {
  const t = useTheme();
  const router = useRouter();
  const [ctx, setCtx] = useState<AppContext | null>(null);
  const [stats, setStats] = useState<{ due: number; retained: number; learning: number } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      bootstrap()
        .then(async (base) => {
          const c = await loadActive(base);
          if (!c) return router.replace('/onboarding');
          setCtx(c);
          setStats({
            due: await countDue(c.db, c.lang, Date.now()),
            retained: await countRetainedWords(c.db, c.lang),
            learning: await countLearningWords(c.db, c.lang),
          });
        })
        .catch((e) => setError(String(e)));
    }, [router]),
  );

  if (error) {
    return (
      <Screen title="Un problème est survenu">
        <Text style={{ color: t.bad, fontSize: 16 }}>{error}</Text>
        <Text style={{ color: t.muted }}>
          Tes données ne sont pas perdues : va dans Réglages pour exporter une sauvegarde, puis
          relance l’appli.
        </Text>
        <Button label="Leçons et notes" onPress={() => router.push('/lessons')} secondary />
        <Button label="Réglages" onPress={() => router.push('/settings')} secondary />
      </Screen>
    );
  }
  if (!ctx || !stats) return <ActivityIndicator style={s.center} />;
  return (
    <Screen>
      <VoiceBanner locale={ctx.ttsLocale} languageName={ctx.languageName} />
      <View style={{ alignItems: 'center', marginVertical: 24 }}>
        <Text style={[s.lang, { color: t.muted }]}>{ctx.languageName}</Text>
        <Text
          accessibilityLabel={`${stats.retained} mots retenus`}
          style={[s.big, { color: t.text }]}
        >
          {stats.retained}
        </Text>
        <Text style={[s.sub, { color: t.text }]}>
          {stats.retained <= 1 ? 'mot retenu' : 'mots retenus'}
        </Text>
        <Text style={[s.small, { color: t.muted }]}>
          {stats.learning} en cours d’apprentissage · {stats.due} révision{stats.due > 1 ? 's' : ''}{' '}
          due
          {stats.due > 1 ? 's' : ''}
        </Text>
      </View>
      <Button label="Commencer la session" onPress={() => router.push('/review')} />
      <Button label="Leçons et notes" onPress={() => router.push('/lessons')} secondary />
      <Button label="Réglages" onPress={() => router.push('/settings')} secondary />
    </Screen>
  );
}

const s = StyleSheet.create({
  center: { flex: 1 },
  lang: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  big: { fontSize: 72, fontWeight: '700' },
  sub: { fontSize: 22, fontWeight: '600' },
  small: { fontSize: 15, marginTop: 8, textAlign: 'center' },
});
