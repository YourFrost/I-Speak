import { StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { useTheme } from './theme';

/** Confirmation en ligne (Alert n'existe pas sur le web) : message + boutons d'action + annuler. */
export function ConfirmPanel(props: {
  message: string;
  actions: { label: string; onPress: () => void }[];
  onCancel: () => void;
}) {
  const t = useTheme();
  return (
    <View style={[s.box, { borderColor: t.warn, backgroundColor: t.card }]}>
      <Text style={{ color: t.text, fontSize: 16 }}>{props.message}</Text>
      {props.actions.map((a) => (
        <Button key={a.label} label={a.label} onPress={a.onPress} />
      ))}
      <Button label="Annuler" onPress={props.onCancel} secondary />
    </View>
  );
}

const s = StyleSheet.create({ box: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 12 } });
