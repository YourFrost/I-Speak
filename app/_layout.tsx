import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { bootstrap } from '@/bootstrap';
import { getSetting, SETTING } from '@/db/profiles';
import { initNotifications } from '@/notifications';
import {
  ThemePreferenceContext,
  ThemeSetterContext,
  useTheme,
  type ThemePreference,
} from '@/ui/theme';

function Shell() {
  const t = useTheme();
  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.bg },
          headerTintColor: t.text,
          contentStyle: { backgroundColor: t.bg },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'I-Speak' }} />
        <Stack.Screen name="review" options={{ title: 'Session', headerBackTitle: 'Accueil' }} />
        <Stack.Screen name="onboarding" options={{ title: 'Bienvenue' }} />
        <Stack.Screen name="quiz" options={{ title: 'Quiz de niveau', headerBackVisible: false }} />
        <Stack.Screen name="settings" options={{ title: 'Réglages' }} />
        <Stack.Screen name="chapter/[id]" options={{ title: 'Chapitre' }} />
        <Stack.Screen name="lessons" options={{ title: 'Leçons et notes' }} />
        <Stack.Screen name="about" options={{ title: 'À propos' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [pref, setPref] = useState<ThemePreference>('auto');
  useEffect(() => {
    try {
      initNotifications();
    } catch {
      /* module natif indisponible (tests, Expo Go) */
    }
    bootstrap()
      .then(async ({ db }) => {
        const v = await getSetting(db, SETTING.theme);
        if (v === 'light' || v === 'dark' || v === 'auto') setPref(v);
      })
      .catch(() => {});
  }, []);
  return (
    <ThemePreferenceContext.Provider value={pref}>
      <ThemeSetterContext.Provider value={setPref}>
        <Shell />
      </ThemeSetterContext.Provider>
    </ThemePreferenceContext.Provider>
  );
}
