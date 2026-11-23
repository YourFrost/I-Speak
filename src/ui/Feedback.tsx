import { StyleSheet, Text, View } from 'react-native';
import type { DiffOp, Grade } from '@/engine/grading/grade';
import { useTheme, type Theme } from './theme';

const label = (d: DiffOp) =>
  d.type === 'extra' ? d.actual : d.type === 'ok' ? d.word : d.expected;

const diffStyle = (d: DiffOp, t: Theme) => ({
  fontSize: 22,
  color: d.type === 'ok' ? t.text : d.type === 'accent' ? t.warn : t.bad,
  textDecorationLine:
    d.type === 'extra'
      ? ('line-through' as const)
      : d.type === 'missing'
        ? ('underline' as const)
        : ('none' as const),
});

/** Résultat d'un exercice écrit : verdict, différence précise, bonne réponse si faux. */
export function Feedback({ grade, answer }: { grade: Grade; answer: string }) {
  const t = useTheme();
  const head =
    grade.result === 'correct'
      ? { txt: 'Correct', c: t.ok }
      : grade.result === 'accent'
        ? { txt: 'Correct, attention à l’accent', c: t.warn }
        : { txt: 'Pas tout à fait', c: t.bad };
  return (
    <View style={{ marginVertical: 16 }}>
      <Text style={[s.head, { color: head.c }]}>{head.txt}</Text>
      <Text style={s.diff}>
        {grade.diff.map((d, i) => (
          <Text key={i} style={diffStyle(d, t)}>
            {label(d)}{' '}
          </Text>
        ))}
      </Text>
      {grade.result !== 'correct' && (
        <Text style={[s.ans, { color: t.muted }]}>Réponse : {answer}</Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  head: { fontSize: 18, fontWeight: '700', marginBottom: 6 },
  diff: { lineHeight: 32 },
  ans: { fontSize: 16, marginTop: 4 },
});
