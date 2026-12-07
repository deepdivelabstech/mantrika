import { createNavigationContainerRef } from '@react-navigation/native';

/** Lets code outside screens (notification taps) navigate once the container is ready. */
export const navigationRef = createNavigationContainerRef();

/** Brings the Counter tab forward, if the navigator is mounted. */
export function openCounter() {
  if (!navigationRef.isReady()) return;
  // Untyped root ref: the nested Tabs > Counter route is valid in RootNavigator.
  (navigationRef.navigate as (name: string, params?: object) => void)('Tabs', {
    screen: 'Counter',
  });
}
