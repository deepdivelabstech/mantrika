import { toLocalDateString } from '@/shared/lib/dateHelpers';
import { isStreakLapsed } from '@/shared/lib/streak';
import type { Language, ProgressState, Settings } from '@/shared/types/models';

/** Everything the home-screen widget shows, already resolved for "today". */
export type WidgetSnapshot = {
  streakDays: number;
  roundsToday: number;
  goalMalas: number;
  lang: Language;
};

export const WIDGET_NAME = 'Streak';

export const EMPTY_SNAPSHOT: WidgetSnapshot = {
  streakDays: 0,
  roundsToday: 0,
  goalMalas: 1,
  lang: 'en',
};

/**
 * Resolves stored progress for the widget: yesterday's rounds don't count as
 * today's, and a lapsed streak shows 0 even before the app resets it.
 */
export function snapshotFrom(
  progress: Partial<ProgressState> | undefined,
  settings: Partial<Settings> | undefined,
  now = new Date(),
): WidgetSnapshot {
  const today = toLocalDateString(now);
  const last = progress?.lastActiveDate ?? '';
  return {
    streakDays: last && !isStreakLapsed(today, last) ? (progress?.streakDays ?? 0) : 0,
    roundsToday: last === today ? (progress?.roundsToday ?? 0) : 0,
    goalMalas: settings?.dailyGoalMalas ?? EMPTY_SNAPSHOT.goalMalas,
    lang: settings?.lang === 'hi' ? 'hi' : 'en',
  };
}
