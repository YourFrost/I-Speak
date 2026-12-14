import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { useTheme } from './theme';

export function Screen(props: { title?: string; subtitle?: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
        {props.title ? (
          <Text accessibilityRole="header" style={[s.title, { color: t.text }]}>
            {props.title}
          </Text>
        ) : null}
        {props.subtitle ? <Text style={[s.sub, { color: t.muted }]}>{props.subtitle}</Text> : null}
        {props.children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function SectionTitle({ children }: { children: string }) {
  const t = useTheme();
  return (
    <Text accessibilityRole="header" style={[s.section, { color: t.muted }]}>
      {children}
    </Text>
  );
}

const s = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 24, gap: 14 },
  title: { fontSize: 28, fontWeight: '700' },
  sub: { fontSize: 16, marginBottom: 4 },
  section: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 16,
  },
});
