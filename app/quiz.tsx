import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { bootstrap, loadActive, type AppContext } from '@/bootstrap';
import { listChapters, listPlacement } from '@/db/content';
import { LevelQuiz, type QuizResult } from '@/engine/placement/quiz';
import { applyStart, isBeyondContent, startIndexForCefr } from '@/engine/placement/start';
import type { PackChapter, PackPlacementItem } from '@/packs/schema';
import { speak } from '@/tts/tts';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { useTheme } from '@/ui/theme';

export default function Quiz() {
  const t = useTheme();
  const router = useRouter();
  const { n } = useLocalSearchParams<{ n?: string }>();
  const length = Number(n) === 20 ? 20 : 12;
  const [ctx, setCtx] = useState<AppContext | null>(null);
  const [chapters, setChapters] = useState<PackChapter[]>([]);
  const [quiz, setQuiz] = useState<LevelQuiz | null>(null);
  const [qn, setQn] = useState(0);
  const [item, setItem] = useState<PackPlacementItem | null>(null);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const c = await loadActive(await bootstrap());
      if (!c) return router.replace('/onboarding');
      setQuiz(new LevelQuiz(await listPlacement(c.db, c.lang), length));
      setChapters(await listChapters(c.db, c.lang));
      setCtx(c);
    })();
  }, [router, length]);

  const advance = () => {
    if (!quiz || !ctx) return;
    const nx = quiz.next();
    setItem(nx);
    if (nx?.type === 'listening') speak(nx.text, ctx.ttsLocale);
    if (!nx) setResult(quiz.result());
    setQn(quiz.questionCount);
  };

  if (!ctx || !quiz) return <ActivityIndicator style={{ flex: 1 }} />;

  const begin = (startIdx: number, cefr: QuizResult['cefr'] | null) => async () => {
    setSaving(true);
    await applyStart(ctx.db, ctx.lang, chapters, startIdx, cefr);
    router.replace('/');
  };

  if (result) {
    const startIdx = startIndexForCefr(result.cefr, chapters.length);
    const chapter = chapters[startIdx];
    return (
      <Screen title={`Niveau estimé : ${result.cefr}`} subtitle="Quiz terminé">
        <Text style={{ color: t.text, fontSize: 16 }}>
          {result.correct} bonne{result.correct > 1 ? 's' : ''} réponse
          {result.correct > 1 ? 's' : ''} sur {result.answered}. C’est une estimation : tu pourras
          refaire le quiz depuis les Réglages.
        </Text>
        {chapter && startIdx > 0 ? (
          <Text style={{ color: t.text, fontSize: 16 }}>
            Ton parcours peut commencer au chapitre {startIdx + 1} : « {chapter.title} ». Les
            chapitres précédents seront considérés comme acquis.
          </Text>
        ) : (
          <Text style={{ color: t.text, fontSize: 16 }}>
            Ton parcours commence au chapitre 1, avec les bases.
          </Text>
        )}
        {isBeyondContent(result.cefr) && (
          <Text style={{ color: t.warn, fontSize: 15 }}>
            Le contenu actuel de cette langue couvre surtout A1 à A2 : tu iras vite, et la suite
            viendra avec les prochaines versions.
          </Text>
        )}
        <View style={{ height: 8 }} />
        <Button
          label={startIdx > 0 ? `Commencer au chapitre ${startIdx + 1}` : 'Commencer le parcours'}
          onPress={begin(startIdx, result.cefr)}
          disabled={saving}
        />
        {startIdx > 0 && (
          <Button
            label="Plutôt depuis le chapitre 1"
            onPress={begin(0, result.cefr)}
            disabled={saving}
            secondary
          />
        )}
      </Screen>
    );
  }

  if (!started) {
    return (
      <Screen title="Quiz de niveau" subtitle={`${length} épreuves`}>
        <Text style={{ color: t.text, fontSize: 16 }}>
          Vocabulaire, grammaire, lecture et écoute. Les questions s’adaptent : elles montent en
          difficulté quand tu réussis. Ne devine pas : « Je ne sais pas » est une bonne réponse.
        </Text>
        <Button
          label="C’est parti"
          onPress={() => {
            setStarted(true);
            advance();
          }}
        />
        <Button label="Passer le quiz" onPress={begin(0, null)} secondary />
      </Screen>
    );
  }

  if (!item) return <ActivityIndicator style={{ flex: 1 }} />;
  const listening = item.type === 'listening';
  return (
    <Screen subtitle={`Question ${qn + 1} sur ${length}`}>
      <Text style={{ color: t.muted, fontSize: 16 }}>{item.prompt}</Text>
      {listening ? (
        <Button label="🔊 Réécouter" onPress={() => speak(item.text, ctx.ttsLocale)} secondary />
      ) : (
        <Text accessibilityRole="header" style={{ color: t.text, fontSize: 28, fontWeight: '700' }}>
          {item.text}
        </Text>
      )}
      <View style={{ gap: 10 }}>
        {item.choices.map((c, i) => (
          <Button
            key={i}
            label={c}
            secondary
            onPress={() => {
              quiz.answer(i);
              advance();
            }}
          />
        ))}
        <Button
          label="Je ne sais pas"
          secondary
          onPress={() => {
            quiz.answer(null);
            advance();
          }}
        />
      </View>
    </Screen>
  );
}
