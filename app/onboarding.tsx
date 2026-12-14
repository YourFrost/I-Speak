import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { bootstrap, type PackInfo } from '@/bootstrap';
import {
  listProfiles,
  saveProfile,
  setSetting,
  SETTING,
  type Goal,
  type Level,
} from '@/db/profiles';
import { GOALS, LEVELS, MINUTES } from '@/engine/goals';
import { Button } from '@/ui/Button';
import { Choices } from '@/ui/Choice';
import { Screen } from '@/ui/Screen';
import { useTheme } from '@/ui/theme';

const STEPS = ['Langue', 'Objectif', 'Niveau', 'Temps quotidien'] as const;

export default function Onboarding() {
  const t = useTheme();
  const router = useRouter();
  const { add } = useLocalSearchParams<{ add?: string }>();
  const [packs, setPacks] = useState<PackInfo[] | null>(null);
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState<string | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    bootstrap().then(async ({ db, packs: all }) => {
      // À l'ajout d'une langue, on ne propose que celles qui n'ont pas encore de profil.
      const done = new Set((await listProfiles(db)).map((p) => p.lang));
      const available = add ? all.filter((p) => !done.has(p.lang)) : all;
      setPacks(available);
      if (available.length === 1) setLang(available[0].lang);
    });
  }, [add]);

  if (!packs) return <ActivityIndicator style={{ flex: 1 }} />;
  if (packs.length === 0) {
    return (
      <Screen title="Aucune autre langue disponible">
        <Text style={{ color: t.muted, fontSize: 16 }}>
          Toutes les langues installées sont déjà configurées.
        </Text>
        <Button label="Retour" onPress={() => router.back()} />
      </Screen>
    );
  }

  const valid = [lang, goal, level, minutes][step] !== null;
  const last = step === STEPS.length - 1;

  const finish = async () => {
    if (!lang || !goal || !level || !minutes) return;
    setSaving(true);
    const { db } = await bootstrap();
    await saveProfile(db, {
      lang,
      goal,
      level,
      dailyMinutes: minutes,
      placementDone: level === 'debutant',
      createdAt: Date.now(),
    });
    await setSetting(db, SETTING.activeLang, lang);
    router.replace(level === 'debutant' ? '/' : '/placement');
  };

  return (
    <Screen title={STEPS[step]} subtitle={`Étape ${step + 1} sur ${STEPS.length}`}>
      {step === 0 && (
        <Choices
          options={packs.map((p) => ({ id: p.lang, label: p.name, hint: p.nativeName }))}
          value={lang}
          onChange={setLang}
        />
      )}
      {step === 1 && (
        <>
          <Text style={{ color: t.muted, fontSize: 15 }}>
            Ton objectif détermine les thèmes de vocabulaire vus en premier et la part d’exercices
            oraux.
          </Text>
          <Choices
            options={GOALS.map((g) => ({ id: g.id, label: g.label, hint: g.hint }))}
            value={goal}
            onChange={setGoal}
          />
        </>
      )}
      {step === 2 && (
        <>
          <Text style={{ color: t.muted, fontSize: 15 }}>
            Si tu n’es pas débutant, un test rapide (une dizaine de mots) évitera de te faire
            réviser ce que tu sais déjà.
          </Text>
          <Choices options={LEVELS} value={level} onChange={setLevel} />
        </>
      )}
      {step === 3 && (
        <>
          <Text style={{ color: t.muted, fontSize: 15 }}>
            Quelques minutes par jour, régulièrement, valent mieux qu’une longue séance de temps en
            temps.
          </Text>
          <Choices
            options={MINUTES.map((m) => ({ id: m, label: `${m} minutes par jour` }))}
            value={minutes}
            onChange={setMinutes}
          />
        </>
      )}
      <View style={{ height: 8 }} />
      <Button
        label={last ? (level === 'debutant' ? 'Commencer' : 'Continuer vers le test') : 'Suivant'}
        onPress={last ? finish : () => setStep(step + 1)}
        disabled={!valid || saving}
      />
      {step > 0 && <Button label="Retour" onPress={() => setStep(step - 1)} secondary />}
    </Screen>
  );
}
