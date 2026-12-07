import { Platform } from 'react-native';

/**
 * Redraws the home-screen widget from live (in-memory) state. Android only;
 * a no-op elsewhere and when no widget is placed. Called on milestones that
 * change what it shows, not on every bead.
 */
export function refreshWidget() {
  if (Platform.OS !== 'android') return;
  // Required lazily so web and iOS bundles never load the native module.
  /* eslint-disable @typescript-eslint/no-var-requires */
  const { updateWidgetFromStores } =
    require('@/widget/updateWidget') as typeof import('@/widget/updateWidget');
  /* eslint-enable @typescript-eslint/no-var-requires */
  void updateWidgetFromStores().catch(() => undefined);
}
