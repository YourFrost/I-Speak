import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { bootstrap, loadActive, type AppContext } from '@/bootstrap';
import { listDialogues, listGrammar, listLessons } from '@/db/content';
import {
  doneSteps,
  loadChapterViews,
  markStepDone,
  openChapter,
  VALIDATE_AT,
  type ChapterView,
} from '@/engine/chapters/progress';
import { acquiredWordIds } from '@/engine/chapters/progress';
import { now } from '@/engine/clock';
import { Button } from '@/ui/Button';
import { DialogueView, Fold, GrammarView, LessonView } from '@/ui/ContentViews';
import { ProgressBar } from '@/ui/ProgressBar';
import { Screen, SectionTitle } from '@/ui/Screen';
import { useTheme } from '@/ui/theme';
import type { PackDialogue, PackGrammarNote, PackLesson } from '@/packs/schema';

interface WordRow {
  id: string;
  lemma: string;
  gloss: string;
}

export default function ChapterScreen() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [ctx, setCtx] = useState<AppContext | null>(null);
  const [view, setView] = useState<ChapterView | null>(null);
  const [content, setContent] = useState<{
    lessons: PackLesson[];
    grammar: PackGrammarNote[];
    dialogues: PackDialogue[];
  } | null>(null);
  const [words, setWords] = useState<WordRow[]>([]);
  const [acquired, setAcquired] = useState<Set<string>>(new Set());
  const [done, setDone] = useState<Set<string>>(new Set());

  const refresh = useCallback(
    async (c: AppContext) => {
      setView((await loadChapterViews(c.db, c.lang)).find((v) => v.chapter.id === id) ?? null);
      setAcquired(await acquiredWordIds(c.db, c.lang));
      setDone(await doneSteps(c.db, c.lang));
    },
    [id],
  );

  useEffect(() => {
    (async () => {
      const c = await loadActive(await bootstrap());
      if (!c) return router.replace('/onboarding');
      setCtx(c);
      setContent({
        lessons: await listLessons(c.db, c.lang),
        grammar: await listGrammar(c.db, c.lang),
        dialogues: await listDialogues(c.db, c.lang),
      });
      setWords(
        await c.db.all<WordRow>('SELECT id, lemma, gloss FROM words WHERE lang=? ORDER BY rank', [
          c.lang,
        ]),
      );
      await refresh(c);
    })();
  }, [router, refresh]);

  if (!ctx || !view || !content) return <ActivityIndicator style={{ flex: 1 }} />;
  const { chapter } = view;
  const locked = view.state === 'locked';
  const chapterWords = words.filter((w) => chapter.wordIds.includes(w.id));

  return (
    <Screen title={`${view.index + 1}. ${chapter.title}`} subtitle={chapter.summary}>
      <ProgressBar ratio={view.ratio} label={`${view.acquired} mots sur ${view.total}`} />
      <Text style={{ color: t.muted, fontSize: 14 }}>
        {view.acquired} / {view.total} mots acquis · {Math.round(VALIDATE_AT * 100)} % pour valider
        le chapitre
      </Text>
      {locked ? (
        <>
          <Text style={{ color: t.text, fontSize: 16 }}>
            Ce chapitre s’ouvre quand le chapitre en cours est validé. Tu peux aussi l’ouvrir tout
            de suite si tu préfères avancer.
          </Text>
          <Button
            label="Ouvrir quand même"
            onPress={async () => {
              await openChapter(ctx.db, ctx.lang, chapter.id, now());
              await refresh(ctx);
            }}
            secondary
          />
        </>
      ) : (
        <Button
          label="Étudier ce chapitre"
          onPress={() => router.push(`/review?chapter=${chapter.id}`)}
        />
      )}

      {chapter.steps.length > 0 && <SectionTitle>Leçons et notes du chapitre</SectionTitle>}
      {chapter.steps.map((st) => {
        const key = `${chapter.id}/${st.ref}`;
        const onOpen = async () => {
          await markStepDone(ctx.db, ctx.lang, chapter.id, st.ref, now());
          setDone((d) => new Set(d).add(key));
        };
        if (st.type === 'lesson') {
          const l = content.lessons.find((x) => x.id === st.ref);
          return l ? (
            <Fold
              key={key}
              id={st.ref}
              title={`Leçon : ${l.title}`}
              reviewed={l.reviewed}
              done={done.has(key)}
              onOpen={onOpen}
            >
              <LessonView lesson={l} locale={ctx.ttsLocale} />
            </Fold>
          ) : null;
        }
        if (st.type === 'grammar') {
          const g = content.grammar.find((x) => x.id === st.ref);
          return g ? (
            <Fold
              key={key}
              id={st.ref}
              title={`Grammaire : ${g.title}`}
              reviewed={g.reviewed}
              done={done.has(key)}
              onOpen={onOpen}
            >
              <GrammarView note={g} />
            </Fold>
          ) : null;
        }
        const d = content.dialogues.find((x) => x.id === st.ref);
        return d ? (
          <Fold
            key={key}
            id={st.ref}
            title={`Dialogue : ${d.title}`}
            reviewed={d.reviewed}
            done={done.has(key)}
            onOpen={onOpen}
          >
            <DialogueView dialogue={d} locale={ctx.ttsLocale} />
          </Fold>
        ) : null;
      })}

      <SectionTitle>Mots du chapitre</SectionTitle>
      <View style={{ gap: 4 }}>
        {chapterWords.map((w) => (
          <Text key={w.id} style={{ color: acquired.has(w.id) ? t.ok : t.text, fontSize: 16 }}>
            {acquired.has(w.id) ? '✓ ' : '· '}
            {w.lemma} <Text style={{ color: t.muted }}>— {w.gloss}</Text>
          </Text>
        ))}
      </View>
    </Screen>
  );
}
