import { StyleSheet, View } from 'react-native';
import { speak } from '@/tts/tts';
import { Button } from './Button';

export function SpeakButtons({ text, locale }: { text: string; locale: string }) {
  return (
    <View style={s.row}>
      <View style={{ flex: 1 }}>
        <Button label="🔊 Écouter" onPress={() => speak(text, locale)} secondary />
      </View>
      <View style={{ flex: 1 }}>
        <Button
          label="🐢 Lentement"
          onPress={() => speak(text, locale, { slow: true })}
          secondary
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({ row: { flexDirection: 'row', gap: 12 } });
