import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { bootstrap, loadActive, type AppContext } from '@/bootstrap';
import { listFalseFriends, listGrammar, listLessons } from '@/db/content';
import type { PackFalseFriend, PackGrammarNote, PackLesson } from '@/packs/schema';
import { Screen, SectionTitle } from '@/ui/Screen';
import { SpeakButtons } from '@/ui/SpeakButtons';
import { useTheme } from '@/ui/theme';

function ToReview({ reviewed }: { reviewed?: boolean }) {
  const t = useTheme();
  if (reviewed !== false) return null;
  return <Text style={[s.badge, { color: t.warn, borderColor: t.warn }]}>à relire</Text>;
}

function Fold({
  id,
  title,
  reviewed,
  children,
}: {
  id: string;
  title: string;
  reviewed?: boolean;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={[s.card, { backgroundColor: t.card, borderColor: t.border }]}>
      <Pressable
        testID={`fold-${id}`}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((o) => !o)}
        style={s.head}
      >
        <Text style={[s.title, { color: t.text }]}>{title}</Text>
        <ToReview reviewed={reviewed} />
      </Pressable>
      {open && <View style={{ marginTop: 8 }}>{children}</View>}
    </View>
  );
}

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
          {l.blocks.map((b, i) => (
            <View key={i} style={{ marginBottom: 10 }}>
              <Text style={[s.body, { color: t.text }]}>{b.text}</Text>
              {b.ex ? (
                <>
                  <Text style={[s.ex, { color: t.text }]}>{b.ex}</Text>
                  {b.fr ? <Text style={{ color: t.muted }}>{b.fr}</Text> : null}
                  <SpeakButtons text={b.ex.replace(/,/g, '.')} locale={ctx.ttsLocale} />
                </>
              ) : null}
            </View>
          ))}
        </Fold>
      ))}
      {data.grammar.length > 0 && <SectionTitle>Grammaire</SectionTitle>}
      {data.grammar.map((g) => (
        <Fold key={g.id} id={g.id} title={g.title} reviewed={g.reviewed}>
          <Text style={[s.body, { color: t.text }]}>{g.body}</Text>
        </Fold>
      ))}
      {data.ff.length > 0 && <SectionTitle>Faux amis</SectionTitle>}
      {data.ff.map((f) => (
        <Fold key={f.id} id={f.id} title={f.target} reviewed={f.reviewed}>
          <Text style={[s.body, { color: t.text }]}>{f.pitfallFr}</Text>
        </Fold>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 8 },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 32,
  },
  title: { fontSize: 17, fontWeight: '600', flex: 1 },
  body: { fontSize: 16, lineHeight: 24 },
  ex: { fontSize: 18, fontWeight: '600', marginTop: 4 },
  badge: {
    fontSize: 12,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
});
