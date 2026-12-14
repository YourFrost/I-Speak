import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { bootstrap } from '@/bootstrap';
import { Screen, SectionTitle } from '@/ui/Screen';
import { useTheme } from '@/ui/theme';

interface Attribution {
  source: string;
  license: string;
  url?: string;
}

const STATIC_CREDITS: Attribution[] = [
  {
    source: 'FSRS (algorithme de répétition espacée) via ts-fsrs',
    license: 'MIT',
    url: 'https://github.com/open-spaced-repetition/ts-fsrs',
  },
  { source: 'Expo et React Native', license: 'MIT', url: 'https://expo.dev' },
  {
    source: 'sql.js (SQLite pour le web)',
    license: 'MIT',
    url: 'https://github.com/sql-js/sql.js',
  },
];

export default function About() {
  const t = useTheme();
  const [packs, setPacks] = useState<
    { name: string; version: string; attributions: Attribution[] }[]
  >([]);

  useEffect(() => {
    bootstrap().then(async ({ db }) => {
      const rows = await db.all<{ name: string; pack_version: string; attributions: string }>(
        'SELECT name, pack_version, attributions FROM packs ORDER BY name',
      );
      setPacks(
        rows.map((r) => ({
          name: r.name,
          version: r.pack_version,
          attributions: JSON.parse(r.attributions) as Attribution[],
        })),
      );
    });
  }, []);

  const Credit = ({ a }: { a: Attribution }) => (
    <View style={{ marginBottom: 8 }}>
      <Text style={{ color: t.text, fontSize: 16 }}>
        {a.source} — {a.license}
      </Text>
      {a.url ? (
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(a.url!)}>
          <Text style={{ color: t.primary, fontSize: 14 }}>{a.url}</Text>
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <Screen title="I-Speak" subtitle={`Version ${Constants.expoConfig?.version ?? '?'}`}>
      <Text style={{ color: t.text, fontSize: 16 }}>
        Application gratuite, sans publicité ni compte : tout reste sur ton appareil et fonctionne
        hors ligne.
      </Text>
      {packs.map((p) => (
        <View key={p.name}>
          <SectionTitle>{`Contenu : ${p.name} (v${p.version})`}</SectionTitle>
          {p.attributions.length === 0 ? (
            <Text style={{ color: t.muted }}>Aucune attribution renseignée.</Text>
          ) : null}
          {p.attributions.map((a) => (
            <Credit key={a.source} a={a} />
          ))}
        </View>
      ))}
      <SectionTitle>Logiciels libres</SectionTitle>
      {STATIC_CREDITS.map((a) => (
        <Credit key={a.source} a={a} />
      ))}
    </Screen>
  );
}
