import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from './theme';

/** Liste de choix exclusifs (une carte par option, la sélectionnée est mise en avant). */
export function Choices<T extends string | number>(props: {
  options: { id: T; label: string; hint?: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <View style={{ gap: 10 }}>
      {props.options.map((o) => {
        const selected = o.id === props.value;
        return (
          <Pressable
            key={String(o.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => props.onChange(o.id)}
            style={[
              s.card,
              {
                backgroundColor: t.card,
                borderColor: selected ? t.primary : t.border,
                borderWidth: selected ? 2 : 1,
              },
            ]}
          >
            <Text style={[s.label, { color: t.text }]}>{o.label}</Text>
            {o.hint ? <Text style={[s.hint, { color: t.muted }]}>{o.hint}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  card: { padding: 16, borderRadius: 14, minHeight: 56, justifyContent: 'center' },
  label: { fontSize: 18, fontWeight: '600' },
  hint: { fontSize: 14, marginTop: 2 },
});
