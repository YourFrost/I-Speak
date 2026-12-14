import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useContext, useState } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import { bootstrap, loadActive, type AppContext, type BaseContext } from '@/bootstrap';
import {
  exportBackup,
  importBackup,
  resetLanguageProgress,
  validateBackup,
  BackupError,
  type Backup,
} from '@/backup/backup';
import { pickBackupFile, shareBackupFile } from '@/backup/files';
import {
  getSetting,
  listProfiles,
  saveProfile,
  setSetting,
  SETTING,
  type Goal,
  type Profile,
} from '@/db/profiles';
import { GOALS, LEVELS, MINUTES } from '@/engine/goals';
import { disableReminder, enableReminder, REMINDER_SUPPORTED } from '@/notifications';
import { Button } from '@/ui/Button';
import { Choices } from '@/ui/Choice';
import { ConfirmPanel } from '@/ui/ConfirmPanel';
import { Screen, SectionTitle } from '@/ui/Screen';
import {
  ThemePreferenceContext,
  ThemeSetterContext,
  useTheme,
  type ThemePreference,
} from '@/ui/theme';

const TIME_RE = /^([01]?\d|2[0-3]):([0-5]\d)$/;

export default function Settings() {
  const t = useTheme();
  const router = useRouter();
  const themePref = useContext(ThemePreferenceContext);
  const setThemePref = useContext(ThemeSetterContext);
  const [base, setBase] = useState<BaseContext | null>(null);
  const [ctx, setCtx] = useState<AppContext | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [reminderOn, setReminderOn] = useState(false);
  const [time, setTime] = useState('19:00');
  const [retention, setRetention] = useState(0.9);
  const [status, setStatus] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<Backup | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const reload = useCallback(async () => {
    const b = await bootstrap();
    setBase(b);
    setCtx(await loadActive(b));
    setProfiles(await listProfiles(b.db));
    setReminderOn((await getSetting(b.db, SETTING.reminderEnabled)) === '1');
    setTime((await getSetting(b.db, SETTING.reminderTime)) ?? '19:00');
    const r = Number(await getSetting(b.db, SETTING.retention));
    setRetention(r >= 0.7 && r <= 0.97 ? r : 0.9);
  }, []);
  useFocusEffect(
    useCallback(() => {
      reload().catch((e) => setStatus(String(e)));
    }, [reload]),
  );

  if (!base) return <ActivityIndicator style={{ flex: 1 }} />;
  const db = base.db;
  const profile = ctx?.profile ?? null;

  const update = async (patch: Partial<Profile>) => {
    if (!profile) return;
    await saveProfile(db, { ...profile, ...patch });
    await reload();
  };

  const applyReminder = async (on: boolean, hhmm: string) => {
    const m = TIME_RE.exec(hhmm);
    if (on && !m) return setStatus('Heure invalide : écris-la sous la forme 19:00.');
    if (on) {
      const res = await enableReminder(Number(m![1]), Number(m![2]));
      if (res === 'denied') {
        setStatus('Notifications refusées : autorise-les dans les réglages du téléphone.');
        return;
      }
      await setSetting(db, SETTING.reminderTime, `${m![1].padStart(2, '0')}:${m![2]}`);
      setStatus(`Rappel quotidien programmé à ${m![1].padStart(2, '0')}:${m![2]}.`);
    } else {
      await disableReminder();
      setStatus('Rappel désactivé.');
    }
    await setSetting(db, SETTING.reminderEnabled, on ? '1' : '0');
    setReminderOn(on);
  };

  const doExport = async () => {
    try {
      const json = JSON.stringify(await exportBackup(db));
      await shareBackupFile(
        json,
        `i-speak-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`,
      );
      setStatus(
        'Sauvegarde créée. Garde ce fichier pour retrouver ta progression sur un autre téléphone.',
      );
    } catch (e) {
      setStatus(`Export impossible : ${String(e)}`);
    }
  };

  const doPick = async () => {
    try {
      const text = await pickBackupFile();
      if (text === null) return;
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        throw new BackupError('Fichier illisible : ce n’est pas une sauvegarde I-Speak.');
      }
      setPendingImport(validateBackup(parsed));
      setStatus(null);
    } catch (e) {
      setStatus(e instanceof BackupError ? e.message : `Import impossible : ${String(e)}`);
    }
  };

  const doImport = async (mode: 'replace' | 'merge') => {
    if (!pendingImport) return;
    try {
      const rep = await importBackup(db, pendingImport, mode);
      setStatus(
        `Import terminé : ${rep.cards} carte(s) reprise(s)` +
          (rep.skippedCards
            ? `, ${rep.skippedCards} ignorée(s) (phrases absentes du pack installé).`
            : '.'),
      );
    } catch (e) {
      setStatus(`Import annulé, rien n’a été modifié : ${String(e)}`);
    }
    setPendingImport(null);
    await reload();
  };

  const doReset = async () => {
    if (!ctx) return;
    await db.transaction(async () => {
      await resetLanguageProgress(db, ctx.lang);
      await db.run('DELETE FROM app_settings WHERE key=?', [SETTING.activeLang]);
    });
    setConfirmReset(false);
    router.replace('/onboarding');
  };

  return (
    <Screen title="Réglages">
      {status ? (
        <Text accessibilityLiveRegion="polite" style={{ color: t.warn, fontSize: 16 }}>
          {status}
        </Text>
      ) : null}

      <SectionTitle>Langue</SectionTitle>
      {profiles.length > 1 && (
        <Choices
          options={profiles.map((p) => ({
            id: p.lang,
            label: base.packs.find((x) => x.lang === p.lang)?.name ?? p.lang,
          }))}
          value={ctx?.lang ?? null}
          onChange={async (lang) => {
            await setSetting(db, SETTING.activeLang, lang);
            await reload();
          }}
        />
      )}
      <Button
        label="Ajouter une langue"
        onPress={() => router.push('/onboarding?add=1')}
        secondary
      />

      {profile && (
        <>
          <SectionTitle>Objectif</SectionTitle>
          <Choices
            options={GOALS.map((g) => ({ id: g.id, label: g.label }))}
            value={profile.goal}
            onChange={(g: Goal) => update({ goal: g })}
          />

          <SectionTitle>Temps quotidien</SectionTitle>
          <Choices
            options={MINUTES.map((m) => ({ id: m, label: `${m} minutes` }))}
            value={profile.dailyMinutes}
            onChange={(m) => update({ dailyMinutes: m })}
          />

          <SectionTitle>Niveau</SectionTitle>
          <Text style={{ color: t.muted }}>
            {LEVELS.find((l) => l.id === profile.level)?.label}
          </Text>
          {profile.level !== 'debutant' && (
            <Button
              label="Refaire le test de placement"
              onPress={() => router.push('/placement')}
              secondary
            />
          )}

          <SectionTitle>Rétention visée</SectionTitle>
          <Text style={{ color: t.muted, fontSize: 14 }}>
            Probabilité de te souvenir d’une phrase quand elle revient. Plus haut = plus de
            révisions.
          </Text>
          <Choices
            options={[0.8, 0.85, 0.9, 0.95].map((r) => ({
              id: r,
              label: `${Math.round(r * 100)} %${r === 0.9 ? ' (conseillé)' : ''}`,
            }))}
            value={retention}
            onChange={async (r) => {
              await setSetting(db, SETTING.retention, String(r));
              setRetention(r);
            }}
          />
        </>
      )}

      <SectionTitle>Apparence</SectionTitle>
      <Choices<ThemePreference>
        options={[
          { id: 'auto', label: 'Automatique (comme le système)' },
          { id: 'light', label: 'Clair' },
          { id: 'dark', label: 'Sombre' },
        ]}
        value={themePref}
        onChange={async (p) => {
          setThemePref(p);
          await setSetting(db, SETTING.theme, p);
        }}
      />

      <SectionTitle>Rappel quotidien</SectionTitle>
      {!REMINDER_SUPPORTED ? (
        <Text style={{ color: t.muted }}>
          Les rappels sont disponibles sur l’application Android.
        </Text>
      ) : (
        <>
          <Text style={{ color: t.muted, fontSize: 14 }}>Heure du rappel (format 19:00)</Text>
          <TextInput
            value={time}
            onChangeText={setTime}
            keyboardType="numbers-and-punctuation"
            accessibilityLabel="Heure du rappel"
            style={{
              color: t.text,
              borderColor: t.border,
              backgroundColor: t.card,
              borderWidth: 1,
              borderRadius: 12,
              padding: 14,
              fontSize: 20,
            }}
          />
          <Button
            label={reminderOn ? 'Enregistrer l’heure' : 'Activer le rappel'}
            onPress={() => applyReminder(true, time)}
          />
          {reminderOn && (
            <Button
              label="Désactiver le rappel"
              onPress={() => applyReminder(false, time)}
              secondary
            />
          )}
        </>
      )}

      <SectionTitle>Sauvegarde</SectionTitle>
      <Text style={{ color: t.muted, fontSize: 14 }}>
        Exporte ta progression dans un fichier pour ne rien perdre en changeant de téléphone.
      </Text>
      <Button label="Exporter ma progression" onPress={doExport} />
      <Button label="Importer une sauvegarde" onPress={doPick} secondary />
      {pendingImport && (
        <ConfirmPanel
          message={`Sauvegarde du ${new Date(pendingImport.exportedAt).toLocaleDateString('fr-FR')} : ${pendingImport.cards.length} carte(s) travaillée(s). Que faire ?`}
          actions={[
            { label: 'Fusionner (garder le plus récent)', onPress: () => doImport('merge') },
            { label: 'Remplacer ma progression', onPress: () => doImport('replace') },
          ]}
          onCancel={() => setPendingImport(null)}
        />
      )}

      <SectionTitle>Autres</SectionTitle>
      <Button label="À propos et crédits" onPress={() => router.push('/about')} secondary />
      {ctx && !confirmReset && (
        <Button
          label={`Effacer ma progression (${ctx.languageName})`}
          onPress={() => setConfirmReset(true)}
          secondary
        />
      )}
      {ctx && confirmReset && (
        <ConfirmPanel
          message={`Effacer toute ta progression en ${ctx.languageName} ? Cette action est irréversible (pense à exporter avant).`}
          actions={[{ label: 'Oui, tout effacer', onPress: doReset }]}
          onCancel={() => setConfirmReset(false)}
        />
      )}
      <View style={{ height: 24 }} />
    </Screen>
  );
}
