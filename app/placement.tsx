import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import { bootstrap, loadActive, type AppContext } from '@/bootstrap';
import { isGlossCorrect } from '@/engine/placement/gloss';
import {
  applyPlacement,
  loadPlacementWords,
  PlacementTest,
  type PlacementWord,
} from '@/engine/placement/placement';
import { speak } from '@/tts/tts';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { useTheme } from '@/ui/theme';

export default function Placement() {
  const t = useTheme();
  const router = useRouter();
  const [ctx, setCtx] = useState<AppContext | null>(null);
  const [test, setTest] = useState<PlacementTest | null>(null);
  const [, bump] = useState(0);
  const [started, setStarted] = useState(false);
  const [word, setWord] = useState<PlacementWord | null>(null);
  const [input, setInput] = useState('');
  const [known, setKnown] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const c = await loadActive(await bootstrap());
      if (!c) return router.replace('/onboarding');
      if (c.profile.level === 'debutant') return router.replace('/');
      const words = await loadPlacementWords(c.db, c.lang);
      setTest(new PlacementTest(words, c.profile.level));
      setCtx(c);
    })();
  }, [router]);

  if (!ctx || !test) return <ActivityIndicator style={{ flex: 1 }} />;

  const finishIfDone = async () => {
    const next = test.next();
    setWord(next);
    setInput('');
    if (!next) {
      const { knownWordIds } = test.result();
      await applyPlacement(ctx.db, ctx.lang, knownWordIds);
      setKnown(knownWordIds.length);
    }
  };

  const answer = async (isKnown: boolean) => {
    test.answer(isKnown);
    bump((n) => n + 1);
    await finishIfDone();
  };

  if (known !== null) {
    return (
      <Screen title="Test terminé">
        <Text style={{ color: t.text, fontSize: 18 }}>
          {known > 0
            ? `${known} mot${known > 1 ? 's' : ''} marqué${known > 1 ? 's' : ''} comme déjà connu${known > 1 ? 's' : ''} : tu ne les réviseras pas.`
            : 'Aucun mot marqué comme connu : on commence par le début, à ton rythme.'}
        </Text>
        <Text style={{ color: t.muted }}>Tu pourras refaire ce test depuis les Réglages.</Text>
        <Button label="Commencer" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  if (!started) {
    return (
      <Screen title="Test rapide" subtitle="Environ 10 mots, une minute.">
        <Text style={{ color: t.text, fontSize: 16 }}>
          On te montre un mot, tu tapes sa traduction en français. Si tu ne sais pas, passe : ça ne
          pénalise rien. Plus tu réponds honnêtement, mieux ton parcours sera réglé.
        </Text>
        <Button
          label="C’est parti"
          onPress={async () => {
            setStarted(true);
            await finishIfDone();
          }}
        />
        <Button label="Passer le test" onPress={() => router.replace('/')} secondary />
      </Screen>
    );
  }

  if (!word) return <ActivityIndicator style={{ flex: 1 }} />;
  return (
    <Screen subtitle={`Question ${test.questionCount + 1}`}>
      <Text accessibilityRole="header" style={{ color: t.text, fontSize: 34, fontWeight: '700' }}>
        {word.lemma}
      </Text>
      <Button label="🔊 Écouter" onPress={() => speak(word.lemma, ctx.ttsLocale)} secondary />
      <Text style={{ color: t.muted, fontSize: 16 }}>Que veut dire ce mot ?</Text>
      <TextInput
        value={input}
        onChangeText={setInput}
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        placeholder="Traduction en français"
        placeholderTextColor={t.muted}
        onSubmitEditing={() => input.trim() && answer(isGlossCorrect(word.gloss, input))}
        style={{
          color: t.text,
          borderColor: t.border,
          backgroundColor: t.card,
          borderWidth: 1,
          borderRadius: 12,
          padding: 14,
          fontSize: 20,
        }}
      />
      <View style={{ gap: 10 }}>
        <Button
          label="Valider"
          onPress={() => answer(isGlossCorrect(word.gloss, input))}
          disabled={input.trim() === ''}
        />
        <Button label="Je ne sais pas" onPress={() => answer(false)} secondary />
      </View>
    </Screen>
  );
}
