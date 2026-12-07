import { switchLanguage, useTransitionStore } from '@/app/LanguageTransition';
import { useSettingsStore } from '@/shared/store/useSettingsStore';

describe('switchLanguage', () => {
  beforeEach(() => {
    useSettingsStore.setState({ lang: 'en' });
    useTransitionStore.setState({ target: null, from: null });
  });

  it('starts the overlay and leaves the language change to it', () => {
    switchLanguage('hi');
    expect(useTransitionStore.getState()).toEqual({ target: 'hi', from: 'en' });
    // The overlay applies it once the screen is covered.
    expect(useSettingsStore.getState().lang).toBe('en');
  });

  it('ignores the language already in use', () => {
    switchLanguage('en');
    expect(useTransitionStore.getState().target).toBeNull();
  });

  it('ignores a second switch while one is running', () => {
    switchLanguage('hi');
    useSettingsStore.setState({ lang: 'hi' });
    switchLanguage('en');
    expect(useTransitionStore.getState()).toEqual({ target: 'hi', from: 'en' });
  });
});
