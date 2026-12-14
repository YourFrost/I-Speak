import { View } from 'react-native';
import { useTheme } from './theme';

export function ProgressBar({ ratio, label }: { ratio: number; label: string }) {
  const t = useTheme();
  const pct = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: pct }}
      style={{ height: 8, borderRadius: 4, backgroundColor: t.border, overflow: 'hidden' }}
    >
      <View style={{ width: `${pct}%`, height: 8, backgroundColor: t.primary }} />
    </View>
  );
}
