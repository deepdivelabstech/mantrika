import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { upcomingObservances, type Observance } from '@/shared/data/observances';
import { toLocalDateString } from '@/shared/lib/dateHelpers';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const DAILY_REMINDER_ID = 'mantrika.daily-reminder';
const STREAK_REMINDER_ID = 'mantrika.streak-risk';
const FESTIVAL_PREFIX = 'mantrika.fest.';

/** Evening hour of the "streak ends tonight" nudge. */
export const STREAK_RISK_HOUR = 20;
/** Morning hour of Ekadashi / Purnima / festival reminders. */
export const FESTIVAL_HOUR = 6;
/** Streaks shorter than this aren't worth a nudge. */
export const STREAK_RISK_MIN_DAYS = 2;

/** Parses 'HH:mm' into hour/minute; returns null for anything malformed. */
export function parseTime(time: string): { hour: number; minute: number } | null {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) return null;
  return { hour: Number(match[1]), minute: Number(match[2]) };
}

/**
 * True when notifications may be scheduled. With `ask`, requests permission
 * if it hasn't been granted yet; without it, never shows a system dialog
 * (background syncs must not interrupt practice with a prompt).
 */
async function ensurePermission(ask: boolean): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;
  if (!ask) return false;
  const req = await Notifications.requestPermissionsAsync();
  return req.status === 'granted';
}

/** Schedules (or clears) the daily local practice reminder, timezone-aware via the device's own clock. */
export async function syncDailyReminder(
  time: string | null,
  title: string,
  body: string,
): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID).catch(() => undefined);
  if (!time) return;

  const parsed = parseTime(time);
  if (!parsed) return;
  if (!(await ensurePermission(true))) return;

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_REMINDER_ID,
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: parsed.hour,
      minute: parsed.minute,
    },
  });
}

/**
 * When the "streak ends tonight" nudge should fire, or null for none: 20:00
 * on the next evening the practitioner might not have counted by. That is
 * today if they haven't counted yet and it's still before 20:00, otherwise
 * tomorrow (having counted today, tomorrow is the next day at risk).
 * A streak that already lapsed (last active before yesterday) gets none.
 */
export function nextStreakRiskTime(input: {
  streakDays: number;
  lastActiveDate: string;
  now: Date;
}): Date | null {
  const { streakDays, lastActiveDate, now } = input;
  if (streakDays < STREAK_RISK_MIN_DAYS || !lastActiveDate) return null;

  const today = toLocalDateString(now);
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toLocalDateString(yesterdayDate);

  const at = new Date(now);
  at.setHours(STREAK_RISK_HOUR, 0, 0, 0);

  if (lastActiveDate === today) {
    at.setDate(at.getDate() + 1);
    return at;
  }
  if (lastActiveDate === yesterday && now < at) return at;
  return null;
}

export async function syncStreakReminder(input: {
  enabled: boolean;
  streakDays: number;
  lastActiveDate: string;
  now?: Date;
  /** Builds the notification text for the streak length it protects. */
  content: (streakDays: number) => { title: string; body: string };
  /** Ask for permission if needed: only when the user just turned this on. */
  ask?: boolean;
}): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelScheduledNotificationAsync(STREAK_REMINDER_ID).catch(() => undefined);
  if (!input.enabled) return;

  const at = nextStreakRiskTime({
    streakDays: input.streakDays,
    lastActiveDate: input.lastActiveDate,
    now: input.now ?? new Date(),
  });
  if (!at || !(await ensurePermission(!!input.ask))) return;

  await Notifications.scheduleNotificationAsync({
    identifier: STREAK_REMINDER_ID,
    content: input.content(input.streakDays),
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
  });
}

/** Morning reminders for the next few sacred days; tapping one opens the counter on its mantra. */
export async function syncFestivalReminders(input: {
  enabled: boolean;
  now?: Date;
  content: (o: Observance) => { title: string; body: string };
  ask?: boolean;
}): Promise<void> {
  if (Platform.OS === 'web') return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync().catch(() => []);
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(FESTIVAL_PREFIX))
      .map((n) =>
        Notifications.cancelScheduledNotificationAsync(n.identifier).catch(() => undefined),
      ),
  );
  if (!input.enabled) return;

  const now = input.now ?? new Date();
  const due = upcomingObservances(toLocalDateString(now))
    .map((o) => ({ o, at: new Date(`${o.date}T${String(FESTIVAL_HOUR).padStart(2, '0')}:00:00`) }))
    .filter(({ at }) => at > now);
  if (due.length === 0 || !(await ensurePermission(!!input.ask))) return;

  await Promise.all(
    due.map(({ o, at }) =>
      Notifications.scheduleNotificationAsync({
        identifier: `${FESTIVAL_PREFIX}${o.date}`,
        content: { ...input.content(o), data: { mantraId: o.mantraId } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
      }),
    ),
  );
}
