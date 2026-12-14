import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { bootstrap, type PackInfo } from '@/bootstrap';
import { listChapters } from '@/db/content';
import {
  listProfiles,
  saveProfile,
  setSetting,
  SETTING,
  type Cefr,
  type Goal,
  type Level,
} from '@/db/profiles';
import { GOALS, LEVEL_CHOICES, MINUTES, QUIZ_LENGTHS } from '@/engine/goals';
import { applyStart, startIndexForCefr } from '@/engine/placement/start';
import { Button } from '@/ui/Button';
import { Choices } from '@/ui/Choice';
import { Screen } from '@/ui/Screen';
import { useTheme } from '@/ui/theme';

type LevelChoice = 'debutant' | 'quiz' | 'manual';

const CEFR_OPTIONS: { id: Cefr; label: string; hint: string }[] = [
  { id: 'A1', label: 'A1 — Débutant', hint: 'Je comprends et je dis des phrases très simples' },
  { id: 'A2', label: 'A2 — Élémentaire', hint: 'Je me débrouille dans les situations courantes' },
  { id: 'B1', label: 'B1 — Intermédiaire', hint: 'Je suis une conversation et je raconte' },
  { id: 'B2', label: 'B2 — Avancé', hint: 'Je parle avec aisance et nuance' },
];

const STEPS = ['Langue', 'Objectif', 'Niveau', 'Temps quotidien'] as const;

export default function Onboarding() {
  const t = useTheme();
  const router = useRouter();
  const { add } = useLocalSearchParams<{ add?: string }>();
  const [packs, setPacks] = useState<PackInfo[] | null>(null);
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState<string | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [levelChoice, setLevelChoice] = useState<LevelChoice | null>(null);
  const [quizLength, setQuizLength] = useState<number | null>(null);
  const [cefr, setCefr] = useState<Cefr | null>(null);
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

  const levelOk =
    levelChoice === 'debutant' ||
    (levelChoice === 'quiz' && quizLength !== null) ||
    (levelChoice === 'manual' && cefr !== null);
  const valid = step === 2 ? levelOk : [lang, goal, null, minutes][step] !== null;
  const last = step === STEPS.length - 1;

  const finish = async () => {
    if (!lang || !goal || !levelChoice || !minutes) return;
    setSaving(true);
    const { db } = await bootstrap();
    const level: Level =
      levelChoice === 'debutant'
        ? 'debutant'
        : cefr === 'B1' || cefr === 'B2'
          ? 'intermediaire'
          : 'notions';
    await saveProfile(db, {
      lang,
      goal,
      level,
      dailyMinutes: minutes,
      placementDone: levelChoice !== 'quiz',
      createdAt: Date.now(),
    });
    await setSetting(db, SETTING.activeLang, lang);
    if (levelChoice === 'quiz') return router.replace(`/quiz?n=${quizLength}`);
    const chapters = await listChapters(db, lang);
    const start = levelChoice === 'manual' && cefr ? startIndexForCefr(cefr, chapters.length) : 0;
    await applyStart(db, lang, chapters, start, levelChoice === 'manual' ? cefr : null);
    router.replace('/');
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
            Ton niveau décide du chapitre où ton parcours commence : les chapitres précédents sont
            considérés comme acquis.
          </Text>
          <Choices options={LEVEL_CHOICES} value={levelChoice} onChange={setLevelChoice} />
          {levelChoice === 'quiz' && (
            <>
              <Text style={{ color: t.muted, fontSize: 15 }}>
                Vocabulaire, grammaire, lecture et écoute : le quiz s’adapte à tes réponses. Ne
                devine pas, « je ne sais pas » est une bonne réponse.
              </Text>
              <Choices
                options={QUIZ_LENGTHS.map((q) => ({ id: q.n, label: q.label, hint: q.hint }))}
                value={quizLength}
                onChange={setQuizLength}
              />
            </>
          )}
          {levelChoice === 'manual' && (
            <Choices options={CEFR_OPTIONS} value={cefr} onChange={setCefr} />
          )}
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
        label={last ? (levelChoice === 'quiz' ? 'Continuer vers le quiz' : 'Commencer') : 'Suivant'}
        onPress={last ? finish : () => setStep(step + 1)}
        disabled={!valid || saving}
      />
      {step > 0 && <Button label="Retour" onPress={() => setStep(step - 1)} secondary />}
    </Screen>
  );
}
