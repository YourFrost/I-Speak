import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ChapterView } from '@/engine/chapters/progress';
import { ProgressBar } from './ProgressBar';
import { useTheme } from './theme';

const STATE_LABEL = {
  done: '✓ Validé',
  current: 'En cours',
  open: 'Ouvert',
  locked: '🔒 Verrouillé',
} as const;

export function ChapterCard(props: {
  view: ChapterView;
  recommended: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const { view } = props;
  const current = view.state === 'current';
  const label = `Chapitre ${view.index + 1}, ${view.chapter.title}, ${STATE_LABEL[view.state]}`;
  return (
    <Pressable
      testID={`chapter-${view.chapter.id}`}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={props.onPress}
      style={[
        s.card,
        {
          backgroundColor: t.card,
          borderColor: current ? t.primary : t.border,
          borderWidth: current ? 2 : 1,
          opacity: view.state === 'locked' ? 0.7 : 1,
        },
      ]}
    >
      <View style={s.row}>
        <Text style={[s.num, { color: t.muted }]}>{view.index + 1}</Text>
        <Text style={[s.title, { color: t.text }]}>{view.chapter.title}</Text>
      </View>
      <Text style={{ color: view.state === 'done' ? t.ok : t.muted, fontSize: 14 }}>
        {STATE_LABEL[view.state]}
        {props.recommended ? ' · conseillé pour ton objectif' : ''}
      </Text>
      <ProgressBar ratio={view.ratio} label={`${view.acquired} mots sur ${view.total}`} />
      <Text style={{ color: t.muted, fontSize: 13 }}>
        {view.acquired} / {view.total} mots acquis
      </Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 14, padding: 14, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  num: { fontSize: 20, fontWeight: '700', minWidth: 24 },
  title: { fontSize: 17, fontWeight: '600', flex: 1 },
});
