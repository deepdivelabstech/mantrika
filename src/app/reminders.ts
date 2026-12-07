import { BUNDLED_CATALOG } from '@/shared/data/mantraCatalog';
import i18n from '@/shared/i18n';
import { displayName } from '@/shared/lib/mantraDisplay';
import { syncFestivalReminders, syncStreakReminder } from '@/shared/lib/notifications';
import { useProgressStore } from '@/shared/store/useProgressStore';
import { useSettingsStore } from '@/shared/store/useSettingsStore';

/**
 * Re-plans the streak nudge from current progress. Called at startup, on
 * returning to the app, and on the first bead of each day (which moves the
 * nudge from tonight to tomorrow night).
 */
export function refreshStreakReminder({ ask = false }: { ask?: boolean } = {}) {
  const { streakReminder } = useSettingsStore.getState();
  const { streakDays, lastActiveDate } = useProgressStore.getState();
  void syncStreakReminder({
    enabled: streakReminder,
    streakDays,
    lastActiveDate,
    ask,
    content: (count) => ({
      title: i18n.t('reminders.streakTitle', { count }),
      body: i18n.t('reminders.streakBody', { count }),
    }),
  }).catch(() => undefined);
}

/** Re-plans the next few Ekadashi / Purnima / festival mornings, in the current language. */
export function refreshFestivalReminders({ ask = false }: { ask?: boolean } = {}) {
  const { festivalReminders, lang } = useSettingsStore.getState();
  void syncFestivalReminders({
    enabled: festivalReminders,
    ask,
    content: (o) => {
      const mantra = BUNDLED_CATALOG.find((m) => m.id === o.mantraId);
      const mantraName = mantra ? displayName(mantra, lang) : '';
      return {
        title: i18n.t('reminders.festivalTitle', { name: lang === 'hi' ? o.nameHi : o.name }),
        body: i18n.t(`reminders.${o.kind}Body`, { mantra: mantraName }),
      };
    },
  }).catch(() => undefined);
}

export function refreshSmartReminders() {
  refreshStreakReminder();
  refreshFestivalReminders();
}
