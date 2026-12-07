import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

import i18n from '@/shared/i18n';

import type { WidgetSnapshot } from './widgetData';

// Fonts copied into the APK by the widget config plugin (see app.config.ts).
const SERIF = 'Newsreader_400Regular';
const SANS_BOLD = 'Manrope_700Bold';
const SANS = 'Manrope_600SemiBold';

/** 2×2 home-screen widget: the streak, today's malas, and a tap into the counter. */
export function StreakWidget({ snapshot }: { snapshot: WidgetSnapshot }) {
  const t = i18n.getFixedT(snapshot.lang);
  const practisedToday = snapshot.roundsToday > 0;
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        borderRadius: 20,
        backgroundGradient: { from: '#7A3A2C', to: '#4E1F17', orientation: 'TL_BR' },
      }}
    >
      <TextWidget
        text="MANTRIKA"
        style={{ fontSize: 10, letterSpacing: 0.2, fontFamily: SANS_BOLD, color: '#E7C9A8' }}
      />
      <FlexWidget style={{ flexDirection: 'column', alignItems: 'center' }}>
        <TextWidget
          text={String(snapshot.streakDays)}
          style={{ fontSize: 44, fontFamily: SERIF, color: '#FBF4EA' }}
        />
        <TextWidget
          text={t('widget.streakLabel')}
          style={{ fontSize: 12, fontFamily: SANS, color: '#F0A254' }}
        />
      </FlexWidget>
      <TextWidget
        text={
          practisedToday
            ? t('widget.malasToday', { done: snapshot.roundsToday, goal: snapshot.goalMalas })
            : t('widget.tapToChant')
        }
        style={{ fontSize: 11, fontFamily: SANS, color: '#FBF4EA' }}
        maxLines={1}
        truncate="END"
      />
    </FlexWidget>
  );
}
