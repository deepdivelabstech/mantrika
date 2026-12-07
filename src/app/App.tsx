import { useCallback, useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import React from 'react';
import * as Notifications from 'expo-notifications';
import { Appearance, AppState, Platform } from 'react-native';

import { AnimatedSplash } from '@/app/AnimatedSplash';
import { initAds } from '@/app/ads';
import { LanguageTransition } from '@/app/LanguageTransition';
import { AppProviders } from '@/app/AppProviders';
import { openCounter } from '@/app/navigationRef';
import {
  refreshFestivalReminders,
  refreshSmartReminders,
  refreshStreakReminder,
} from '@/app/reminders';
import { RootNavigator } from '@/app/RootNavigator';
import i18n from '@/shared/i18n';
import { refreshWidget } from '@/shared/lib/widget';
import { useAppFonts } from '@/shared/hooks/useAppFonts';
import { useSound } from '@/shared/hooks/useSound';
import { useProgressStore } from '@/shared/store/useProgressStore';
import { useSettingsStore } from '@/shared/store/useSettingsStore';
import { useColors, useIsDark } from '@/shared/theme';

void SplashScreen.preventAutoHideAsync();
initAds();

function LanguageSync() {
  const lang = useSettingsStore((s) => s.lang);
  useEffect(() => {
    void i18n.changeLanguage(lang);
  }, [lang]);
  return null;
}

// Applied app-wide so native UI (alerts, keyboard, date picker) follows too.
function AppearanceSync() {
  const appearance = useSettingsStore((s) => s.appearance);
  const ground = useColors().ground;
  useEffect(() => {
    // Not implemented by react-native-web.
    Appearance.setColorScheme?.(appearance === 'system' ? 'unspecified' : appearance);
  }, [appearance]);
  // The window behind the screens, seen during transitions and keyboard moves.
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(ground);
  }, [ground]);
  return null;
}

/**
 * Keeps the streak and festival reminders planned: at startup (once progress
 * has loaded), on every return to the app, and in the new language when it
 * changes. A tapped festival reminder opens the counter on its mantra.
 */
function ReminderSync() {
  const lang = useSettingsStore((s) => s.lang);
  const [progressReady, setProgressReady] = useState(useProgressStore.persist.hasHydrated());

  useEffect(() => {
    return useProgressStore.persist.onFinishHydration(() => setProgressReady(true));
  }, []);

  useEffect(() => {
    if (!progressReady) return;
    refreshStreakReminder(); // festivals are planned by the language effect below
    refreshWidget();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshSmartReminders();
      // Leaving the app: the widget catches up with undo, resets and the last beads.
      else refreshWidget();
    });
    return () => sub.remove();
  }, [progressReady]);

  useEffect(() => {
    if (progressReady) refreshFestivalReminders();
  }, [lang, progressReady]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const open = (response: Notifications.NotificationResponse | null) => {
      const mantraId = response?.notification.request.content.data?.mantraId;
      if (typeof mantraId !== 'string') return;
      useProgressStore.getState().setCurrentMantra(mantraId);
      openCounter();
    };
    // A tap that cold-started the app arrives before this listener existed.
    void Notifications.getLastNotificationResponseAsync()
      .then(open)
      .catch(() => undefined);
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, []);

  return null;
}

function ThemedStatusBar() {
  return <StatusBar style={useIsDark() ? 'light' : 'dark'} />;
}

// Lives at the root, not in a screen: tab screens freeze while unfocused, so a
// soundscape chosen in Settings must not wait for the Counter tab to refocus.
function SoundscapePlayer() {
  useSound();
  return null;
}

export default function App() {
  const [fontsLoaded, fontError] = useAppFonts();
  const [storeHydrated, setStoreHydrated] = useState(useSettingsStore.persist.hasHydrated());

  useEffect(() => {
    return useSettingsStore.persist.onFinishHydration(() => setStoreHydrated(true));
  }, []);

  const [splashDone, setSplashDone] = useState(false);
  const finishSplash = useCallback(() => setSplashDone(true), []);
  const ready = (fontsLoaded || !!fontError) && storeHydrated;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <AppProviders>
      <LanguageSync />
      <AppearanceSync />
      <SoundscapePlayer />
      <ReminderSync />
      <RootNavigator />
      <LanguageTransition />
      <ThemedStatusBar />
      {!splashDone && <AnimatedSplash onFinish={finishSplash} />}
    </AppProviders>
  );
}
