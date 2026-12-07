import { registerRootComponent } from 'expo';
import { Platform } from 'react-native';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);

// The home-screen widget draws through a headless JS task (Android only).
if (Platform.OS === 'android') {
  /* eslint-disable @typescript-eslint/no-var-requires */
  const { registerWidgetTaskHandler } = require('react-native-android-widget');
  const { widgetTaskHandler } = require('./src/widget/widgetTaskHandler');
  /* eslint-enable @typescript-eslint/no-var-requires */
  registerWidgetTaskHandler(widgetTaskHandler);
}
