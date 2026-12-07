import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import type { ProgressState, Settings } from '@/shared/types/models';

import { StreakWidget } from './StreakWidget';
import { EMPTY_SNAPSHOT, snapshotFrom, WIDGET_NAME, type WidgetSnapshot } from './widgetData';

// Keys of the zustand `persist` stores (useProgressStore, useSettingsStore).
const PROGRESS_KEY = 'mantrika.progress.v1';
const SETTINGS_KEY = 'mantrika.settings.v1';

async function readState<T>(key: string): Promise<Partial<T> | undefined> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as { state?: Partial<T> }).state : undefined;
  } catch {
    return undefined;
  }
}

/** Snapshot from storage, for when the app isn't running (added, periodic update). */
export async function loadSnapshot(now = new Date()): Promise<WidgetSnapshot> {
  const [progress, settings] = await Promise.all([
    readState<ProgressState>(PROGRESS_KEY),
    readState<Settings>(SETTINGS_KEY),
  ]);
  return progress || settings ? snapshotFrom(progress, settings, now) : EMPTY_SNAPSHOT;
}

/** Runs headless: Android asks it to draw the widget when added, resized or on its update period. */
export async function widgetTaskHandler({
  widgetInfo,
  widgetAction,
  renderWidget,
}: WidgetTaskHandlerProps) {
  if (widgetInfo.widgetName !== WIDGET_NAME) return;
  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED':
      renderWidget(<StreakWidget snapshot={await loadSnapshot()} />);
      break;
    default:
      break;
  }
}
