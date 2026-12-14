import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { bootstrap, loadActive, type AppContext } from '@/bootstrap';
import { getSetting, SETTING } from '@/db/profiles';
import { loadChapterViews, scopeFor, type ChapterView } from '@/engine/chapters/progress';
import { oralShareFor, themesForGoal } from '@/engine/goals';
import { buildCloze, gradeCloze } from '@/engine/exercises/cloze';
import { buildDictation, gradeDictation } from '@/engine/exercises/dictation';
import { SHADOWING_CHOICES } from '@/engine/exercises/shadowing';
import { buildTranslate, gradeTranslate } from '@/engine/exercises/translate';
import type { Grade } from '@/engine/grading/grade';
import { now } from '@/engine/clock';
import { createScheduler, type AppRating, type Scheduler } from '@/engine/scheduler/scheduler';
import { buildSession, type SessionItem } from '@/engine/session/build';
import { dialogueOfDay, falseFriendsIn, listDialogues, listFalseFriends } from '@/db/content';
import type { PackFalseFriend } from '@/packs/schema';
import { buildListening, listRecentLearned, type ListeningItem } from '@/engine/session/listening';
import { recordReview } from '@/engine/session/review';
import { speak, speakAll, stopSpeaking } from '@/tts/tts';
import { Button } from '@/ui/Button';
import { Feedback } from '@/ui/Feedback';
import { SpeakButtons } from '@/ui/SpeakButtons';
import { useTheme } from '@/ui/theme';

type Phase = 'intro' | 'ask' | 'result';
type Stage = 'items' | 'listening' | 'end';

const phaseFor = (it?: SessionItem): Phase => (it?.isNew ? 'intro' : 'ask');

export default function Session() {
  const t = useTheme();
  const router = useRouter();
  const [ctx, setCtx] = useState<AppContext | null>(null);
  const [queue, setQueue] = useState<SessionItem[] | null>(null);
  const [stage, setStage] = useState<Stage>('items');
  const [phase, setPhase] = useState<Phase>('ask');
  const [input, setInput] = useState('');
  const [result, setResult] = useState<{ grade: Grade; answer: string } | null>(null);
  const [done, setDone] = useState(0);
  const [listening, setListening] = useState<ListeningItem | null>(null);
  const [showText, setShowText] = useState(false);
  const [friends, setFriends] = useState<PackFalseFriend[]>([]);
  const startedAt = useRef(0);
  const viewsAtStart = useRef<ChapterView[]>([]);
  const { chapter } = useLocalSearchParams<{ chapter?: string }>();
  const [validated, setValidated] = useState<string[]>([]);
  const sched = useRef<Scheduler | null>(null);

  useEffect(() => {
    (async () => {
      const c = await loadActive(await bootstrap());
      if (!c) return router.replace('/onboarding');
      const retention = Number(await getSetting(c.db, SETTING.retention));
      sched.current = createScheduler({
        retention: retention >= 0.7 && retention <= 0.97 ? retention : 0.9,
      });
      const views = await loadChapterViews(c.db, c.lang);
      viewsAtStart.current = views;
      const items = await buildSession(c.db, c.lang, now(), {
        minutes: c.profile.dailyMinutes,
        oralShare: oralShareFor(c.profile.goal),
        preferredThemes: await themesForGoal(c.db, c.lang, c.profile.goal),
        scope: views.length ? scopeFor(views, chapter) : undefined,
      });
      setFriends(await listFalseFriends(c.db, c.lang));
      setCtx(c);
      setQueue(items);
      setPhase(phaseFor(items[0]));
      setStage(items.length ? 'items' : 'end');
      startedAt.current = now();
    })();
    return () => stopSpeaking();
  }, [router]); // eslint-disable-line react-hooks/exhaustive-deps

  const item = queue?.[0];

  // Audio automatique : découverte, dictée, shadowing.
  useEffect(() => {
    if (!ctx || !item || stage !== 'items') return;
    const auto =
      phase === 'intro' ||
      (phase === 'ask' && (item.kind === 'dictation' || item.kind === 'shadowing'));
    if (auto) speak(item.sentence.text, ctx.ttsLocale);
  }, [ctx, item?.sentence.id, item?.kind, phase, stage]); // eslint-disable-line react-hooks/exhaustive-deps

  // À la fin : quels chapitres viennent d'être validés ?
  useEffect(() => {
    if (stage !== 'end' || !ctx) return;
    (async () => {
      const before = new Set(
        viewsAtStart.current.filter((v) => v.state === 'done').map((v) => v.chapter.id),
      );
      const after = await loadChapterViews(ctx.db, ctx.lang);
      setValidated(
        after
          .filter((v) => v.state === 'done' && !before.has(v.chapter.id))
          .map((v) => v.chapter.title),
      );
    })();
  }, [stage, ctx]);

  if (!ctx || !queue) return <ActivityIndicator style={{ flex: 1 }} />;

  const goListening = async () => {
    const recent = await listRecentLearned(ctx.db, ctx.lang, 4);
    // Un dialogue rédigé du pack prend la priorité dès que l'apprenant a vu quelques phrases.
    const dlg =
      recent.length >= 3 ? dialogueOfDay(await listDialogues(ctx.db, ctx.lang), now()) : null;
    const l = dlg
      ? { title: dlg.title, lines: dlg.lines.map((x, i) => ({ id: `${dlg.id}-${i}`, ...x })) }
      : buildListening(recent);
    setListening(l);
    setStage(l ? 'listening' : 'end');
  };

  const advance = async (requeue: boolean) => {
    if (!item) return;
    stopSpeaking();
    const rest = queue.slice(1);
    const nextQueue = requeue
      ? [...rest, { ...item, kind: 'translate' as const, recorded: true, isNew: false }]
      : rest;
    if (!requeue) setDone((d) => d + 1);
    setQueue(nextQueue);
    setInput('');
    setResult(null);
    setPhase(phaseFor(nextQueue[0]));
    startedAt.current = now();
    if (nextQueue.length === 0) await goListening();
  };

  const record = async (rating: AppRating) => {
    if (!item || item.recorded) return;
    await recordReview(ctx.db, sched.current ?? createScheduler(), {
      lang: ctx.lang,
      sentenceId: item.sentence.id,
      rating,
      exerciseType: item.kind,
      now: now(),
      durationMs: now() - startedAt.current,
    });
  };

  const submitText = async () => {
    if (!item) return;
    const s = item.sentence;
    let r: { grade: Grade; rating: AppRating };
    let answer = s.text;
    if (item.kind === 'cloze') {
      const ex = buildCloze(s)!;
      r = gradeCloze(ex, input);
      answer = ex.answer;
    } else if (item.kind === 'dictation') {
      r = gradeDictation(buildDictation(s), input);
    } else {
      r = gradeTranslate(buildTranslate(s), input);
    }
    setResult({ grade: r.grade, answer });
    setPhase('result');
    await record(r.rating);
  };

  const rateShadowing = async (rating: AppRating) => {
    await record(rating);
    await advance(rating === 'again');
  };

  // ---------- Fin de session ----------
  if (stage === 'end') {
    return (
      <View style={s.wrap}>
        <Text style={[s.title, { color: t.text }]}>
          {done > 0 ? 'Session terminée 🎉' : 'Rien à faire pour l’instant'}
        </Text>
        <Text style={[s.muted, { color: t.muted, textAlign: 'center' }]}>
          {done} phrase(s) travaillée(s).
        </Text>
        {validated.map((title) => (
          <Text key={title} style={[s.title, { color: t.ok, fontSize: 18 }]}>
            Chapitre validé : {title}
          </Text>
        ))}
        <View style={{ height: 24 }} />
        <Button label="Retour à l’accueil" onPress={() => router.back()} />
      </View>
    );
  }

  // ---------- Écoute finale ----------
  if (stage === 'listening' && listening) {
    return (
      <ScrollView contentContainerStyle={s.wrap}>
        <Text style={[s.muted, { color: t.muted }]}>Écoute · sans le texte d’abord</Text>
        <Text style={[s.target, { color: t.text }]}>
          Écoute ces phrases et essaie de les comprendre.
        </Text>
        <Button
          label="▶ Lancer l’écoute"
          onPress={() =>
            speakAll(
              listening.lines.map((l) => l.text),
              ctx.ttsLocale,
            )
          }
        />
        <Button
          label={showText ? 'Masquer le texte' : 'Afficher le texte'}
          onPress={() => setShowText((v) => !v)}
          secondary
        />
        {showText &&
          listening.lines.map((l) => (
            <View key={l.id} style={{ marginTop: 8 }}>
              <Text style={[s.line, { color: t.text }]}>{l.text}</Text>
              <Text style={[s.muted, { color: t.muted }]}>{l.fr}</Text>
            </View>
          ))}
        <View style={{ height: 16 }} />
        <Button
          label="Terminer"
          onPress={() => {
            stopSpeaking();
            setStage('end');
          }}
        />
      </ScrollView>
    );
  }

  if (!item) return <ActivityIndicator style={{ flex: 1 }} />;

  // ---------- Exercices ----------
  const kind = item.kind;
  const cloze = kind === 'cloze' ? buildCloze(item.sentence) : null;
  const header =
    phase === 'intro'
      ? 'Nouvelle phrase'
      : {
          translate: 'Traduis en italien',
          cloze: 'Complète la phrase',
          dictation: 'Écoute et écris',
          shadowing: 'Écoute et répète à voix haute',
        }[kind];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
        <Text style={[s.muted, { color: t.muted }]}>
          {queue.length} restante{queue.length > 1 ? 's' : ''} · {header}
        </Text>

        {phase === 'intro' && (
          <>
            <Text style={[s.target, { color: t.text }]}>{item.sentence.text}</Text>
            <Text style={[s.muted, { color: t.muted }]}>{item.sentence.fr}</Text>
            <SpeakButtons text={item.sentence.text} locale={ctx.ttsLocale} />
            <View style={{ height: 8 }} />
            <Button label="Compris, m’interroger" onPress={() => setPhase('ask')} />
          </>
        )}

        {phase !== 'intro' && kind === 'shadowing' && (
          <>
            <Text style={[s.target, { color: t.text }]}>{item.sentence.text}</Text>
            <Text style={[s.muted, { color: t.muted }]}>{item.sentence.fr}</Text>
            <SpeakButtons text={item.sentence.text} locale={ctx.ttsLocale} />
            <Text style={[s.muted, { color: t.muted, marginTop: 8 }]}>
              Répète la phrase à voix haute, puis évalue-toi honnêtement.
            </Text>
            {SHADOWING_CHOICES.map((c) => (
              <Button
                key={c.rating}
                label={c.label}
                onPress={() => rateShadowing(c.rating)}
                secondary={c.rating !== 'good'}
              />
            ))}
          </>
        )}

        {phase !== 'intro' && kind !== 'shadowing' && (
          <>
            {kind === 'translate' && (
              <Text style={[s.target, { color: t.text }]}>{item.sentence.fr}</Text>
            )}
            {kind === 'cloze' && cloze && (
              <>
                <Text style={[s.target, { color: t.text }]}>
                  {cloze.parts.map((p) => (p.blank ? '_____' : p.text)).join(' ')}
                </Text>
                <Text style={[s.muted, { color: t.muted }]}>{cloze.hint}</Text>
              </>
            )}
            {kind === 'dictation' && (
              <SpeakButtons text={item.sentence.text} locale={ctx.ttsLocale} />
            )}
            <TextInput
              value={input}
              onChangeText={setInput}
              editable={phase === 'ask'}
              autoFocus={kind !== 'dictation'}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              placeholder={kind === 'cloze' ? 'Le mot manquant' : 'Ta réponse'}
              placeholderTextColor={t.muted}
              onSubmitEditing={phase === 'ask' ? submitText : undefined}
              style={[s.input, { color: t.text, borderColor: t.border, backgroundColor: t.card }]}
            />
            {phase === 'ask' ? (
              <Button label="Valider" onPress={submitText} disabled={input.trim() === ''} />
            ) : (
              result && (
                <>
                  <Feedback grade={result.grade} answer={result.answer} />
                  <SpeakButtons text={item.sentence.text} locale={ctx.ttsLocale} />
                  {falseFriendsIn(friends, item.sentence.text).map((f) => (
                    <View
                      key={f.id}
                      style={[s.callout, { borderColor: t.warn, backgroundColor: t.card }]}
                    >
                      <Text style={{ color: t.warn, fontWeight: '700' }}>Attention, faux ami</Text>
                      <Text style={{ color: t.text, fontSize: 16 }}>{f.pitfallFr}</Text>
                    </View>
                  ))}
                  <View style={{ height: 8 }} />
                  <Button
                    label="Suivant"
                    onPress={() => advance(result.grade.result === 'wrong')}
                  />
                </>
              )
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  callout: { borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 12, gap: 4 },
  wrap: { flexGrow: 1, padding: 24, justifyContent: 'center', gap: 12 },
  title: { fontSize: 26, fontWeight: '700', textAlign: 'center' },
  target: { fontSize: 28, fontWeight: '600' },
  line: { fontSize: 22, fontWeight: '500' },
  muted: { fontSize: 16 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 20 },
});
