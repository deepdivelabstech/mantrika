import React from 'react';
import { requestWidgetUpdate } from 'react-native-android-widget';

import { useProgressStore } from '@/shared/store/useProgressStore';
import { useSettingsStore } from '@/shared/store/useSettingsStore';

import { StreakWidget } from './StreakWidget';
import { snapshotFrom, WIDGET_NAME } from './widgetData';

export async function updateWidgetFromStores() {
  const snapshot = snapshotFrom(useProgressStore.getState(), useSettingsStore.getState());
  await requestWidgetUpdate({
    widgetName: WIDGET_NAME,
    renderWidget: () => <StreakWidget snapshot={snapshot} />,
  });
}
