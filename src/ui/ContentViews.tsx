import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { PackDialogue, PackGrammarNote, PackLesson } from '@/packs/schema';
import { speak, speakAll } from '@/tts/tts';
import { Button } from './Button';
import { SpeakButtons } from './SpeakButtons';
import { useTheme } from './theme';

export function ToReview({ reviewed }: { reviewed?: boolean }) {
  const t = useTheme();
  if (reviewed !== false) return null;
  return <Text style={[s.badge, { color: t.warn, borderColor: t.warn }]}>à relire</Text>;
}

/** Carte dépliable ; `onOpen` est appelé à la première ouverture (ex. marquer une étape comme lue). */
export function Fold(props: {
  id: string;
  title: string;
  reviewed?: boolean;
  done?: boolean;
  onOpen?: () => void;
  children: ReactNode;
}) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={[s.card, { backgroundColor: t.card, borderColor: t.border }]}>
      <Pressable
        testID={`fold-${props.id}`}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => {
          if (!open) props.onOpen?.();
          setOpen((o) => !o);
        }}
        style={s.head}
      >
        <Text style={[s.title, { color: t.text }]}>
          {props.done ? '✓ ' : ''}
          {props.title}
        </Text>
        <ToReview reviewed={props.reviewed} />
      </Pressable>
      {open && <View style={{ marginTop: 8 }}>{props.children}</View>}
    </View>
  );
}

export function LessonView({ lesson, locale }: { lesson: PackLesson; locale: string }) {
  const t = useTheme();
  return (
    <>
      {lesson.blocks.map((b, i) => (
        <View key={i} style={{ marginBottom: 10 }}>
          <Text style={[s.body, { color: t.text }]}>{b.text}</Text>
          {b.ex ? (
            <>
              <Text style={[s.ex, { color: t.text }]}>{b.ex}</Text>
              {b.fr ? <Text style={{ color: t.muted }}>{b.fr}</Text> : null}
              <SpeakButtons text={b.ex.replace(/,/g, '.')} locale={locale} />
            </>
          ) : null}
        </View>
      ))}
    </>
  );
}

export function GrammarView({ note }: { note: PackGrammarNote }) {
  const t = useTheme();
  return <Text style={[s.body, { color: t.text }]}>{note.body}</Text>;
}

export function DialogueView({ dialogue, locale }: { dialogue: PackDialogue; locale: string }) {
  const t = useTheme();
  return (
    <>
      <Button
        label="▶ Écouter le dialogue"
        onPress={() =>
          speakAll(
            dialogue.lines.map((l) => l.text),
            locale,
          )
        }
        secondary
      />
      {dialogue.lines.map((l, i) => (
        <Pressable
          key={i}
          accessibilityRole="button"
          accessibilityLabel={`Écouter : ${l.text}`}
          onPress={() => speak(l.text, locale)}
          style={{ marginTop: 8 }}
        >
          <Text style={[s.ex, { color: t.text }]}>{l.text}</Text>
          <Text style={{ color: t.muted }}>{l.fr}</Text>
        </Pressable>
      ))}
    </>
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
    marginLeft: 8,
  },
});
