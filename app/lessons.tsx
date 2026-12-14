import { useEffect, useState } from 'react';
import { ActivityIndicator, Text } from 'react-native';
import { bootstrap, loadActive, type AppContext } from '@/bootstrap';
import { listFalseFriends, listGrammar, listLessons } from '@/db/content';
import type { PackFalseFriend, PackGrammarNote, PackLesson } from '@/packs/schema';
import { Fold, GrammarView, LessonView } from '@/ui/ContentViews';
import { Screen, SectionTitle } from '@/ui/Screen';
import { useTheme } from '@/ui/theme';

export default function Lessons() {
  const t = useTheme();
  const [ctx, setCtx] = useState<AppContext | null>(null);
  const [data, setData] = useState<{
    lessons: PackLesson[];
    grammar: PackGrammarNote[];
    ff: PackFalseFriend[];
  } | null>(null);

  useEffect(() => {
    (async () => {
      const c = await loadActive(await bootstrap());
      if (!c) return;
      setCtx(c);
      setData({
        lessons: await listLessons(c.db, c.lang),
        grammar: await listGrammar(c.db, c.lang),
        ff: await listFalseFriends(c.db, c.lang),
      });
    })();
  }, []);

  if (!ctx || !data) return <ActivityIndicator style={{ flex: 1 }} />;
  const empty = !data.lessons.length && !data.grammar.length && !data.ff.length;
  return (
    <Screen title="Leçons et notes">
      {empty && <Text style={{ color: t.muted }}>Aucune leçon dans ce pack de langue.</Text>}
      {data.lessons.length > 0 && <SectionTitle>Leçons</SectionTitle>}
      {data.lessons.map((l) => (
        <Fold key={l.id} id={l.id} title={l.title} reviewed={l.reviewed}>
          <LessonView lesson={l} locale={ctx.ttsLocale} />
        </Fold>
      ))}
      {data.grammar.length > 0 && <SectionTitle>Grammaire</SectionTitle>}
      {data.grammar.map((g) => (
        <Fold key={g.id} id={g.id} title={g.title} reviewed={g.reviewed}>
          <GrammarView note={g} />
        </Fold>
      ))}
      {data.ff.length > 0 && <SectionTitle>Faux amis</SectionTitle>}
      {data.ff.map((f) => (
        <Fold key={f.id} id={f.id} title={f.target} reviewed={f.reviewed}>
          <GrammarView note={{ id: f.id, title: f.target, body: f.pitfallFr }} />
        </Fold>
      ))}
    </Screen>
  );
}
