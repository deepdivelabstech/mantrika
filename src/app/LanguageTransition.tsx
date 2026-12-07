import React, { useCallback, useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { create } from 'zustand';

import { useSettingsStore } from '@/shared/store/useSettingsStore';
import { fontFamily, makeStyles, useColors } from '@/shared/theme';
import type { Language } from '@/shared/types/models';

const ring = require('../../assets/images/splash-ring.png');

const RING_SIZE = 88;
const HALO_SIZE = 240;
const WORD_SHIFT = 22;

// Each language is named in its own script, as in the Settings pills.
const LANGUAGE_NAME: Record<Language, string> = { en: 'English', hi: 'हिंदी' };

const ease = Easing.out(Easing.cubic);

type TransitionState = {
  /** The language being switched to while the overlay is up; null when idle. */
  target: Language | null;
  from: Language | null;
};

export const useTransitionStore = create<TransitionState>(() => ({ target: null, from: null }));

/**
 * Switch the app language behind a short full-screen overlay instead of
 * swapping every string in place. Ignored when the language is already
 * current or a switch is still running.
 */
export function switchLanguage(lang: Language) {
  const current = useSettingsStore.getState().lang;
  if (lang === current || useTransitionStore.getState().target) return;
  useTransitionStore.setState({ target: lang, from: current });
}

/** Mounted once at the app root; renders nothing while idle. */
export function LanguageTransition() {
  const target = useTransitionStore((s) => s.target);
  const from = useTransitionStore((s) => s.from);
  if (!target || !from) return null;
  return <Overlay key={target} from={from} target={target} />;
}

/**
 * The overlay fades in on the app's ground colour, showing the current
 * language's name beside the bead ring. The ring turns a few beads while that
 * name lifts away and the new one rises in; the app changes language behind
 * the cover, then the overlay fades out on the already-translated screen.
 */
function Overlay({ from, target }: { from: Language; target: Language }) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  const cover = useSharedValue(0);
  const swap = useSharedValue(reduceMotion ? 1 : 0);
  const turn = useSharedValue(0);

  const apply = useCallback(() => useSettingsStore.getState().setLang(target), [target]);
  const finish = useCallback(() => useTransitionStore.setState({ target: null, from: null }), []);

  useEffect(() => {
    const coverIn = reduceMotion ? 150 : 260;
    const hold = reduceMotion ? 450 : 900;
    const coverOut = reduceMotion ? 150 : 320;

    cover.value = withSequence(
      withTiming(1, { duration: coverIn, easing: ease }, (done) => {
        if (done) runOnJS(apply)();
      }),
      withDelay(
        hold,
        withTiming(0, { duration: coverOut, easing: Easing.in(Easing.quad) }, (done) => {
          if (done) runOnJS(finish)();
        }),
      ),
    );
    if (!reduceMotion) {
      swap.value = withDelay(coverIn + 120, withTiming(1, { duration: 480, easing: ease }));
      turn.value = withTiming(1, {
        duration: coverIn + hold + coverOut,
        easing: Easing.inOut(Easing.sin),
      });
    }
  }, [reduceMotion, apply, finish, cover, swap, turn]);

  const rootStyle = useAnimatedStyle(() => ({ opacity: cover.value }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: cover.value,
    transform: [{ scale: 0.7 + 0.3 * cover.value + 0.12 * swap.value }],
  }));
  // 18 beads around the ring: 40° moves it on two beads, as if counted.
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${40 * turn.value}deg` }],
  }));
  const fromStyle = useAnimatedStyle(() => ({
    opacity: 1 - swap.value,
    transform: [{ translateY: -WORD_SHIFT * swap.value }],
  }));
  const toStyle = useAnimatedStyle(() => ({
    opacity: swap.value,
    transform: [{ translateY: WORD_SHIFT * (1 - swap.value) }],
  }));

  return (
    <Animated.View
      style={[styles.root, rootStyle]}
      // Swallows taps so nothing is pressed mid-switch.
      onStartShouldSetResponder={() => true}
      accessibilityLiveRegion="polite"
      accessibilityLabel={LANGUAGE_NAME[target]}
    >
      <View style={styles.center} pointerEvents="none">
        <View style={styles.ringBox}>
          <Animated.View style={[styles.halo, haloStyle]}>
            <Svg width={HALO_SIZE} height={HALO_SIZE}>
              <Defs>
                <RadialGradient id="langHalo" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={colors.saffron} stopOpacity={0.34} />
                  <Stop offset="0.55" stopColor={colors.saffron} stopOpacity={0.12} />
                  <Stop offset="1" stopColor={colors.saffron} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Circle
                cx={HALO_SIZE / 2}
                cy={HALO_SIZE / 2}
                r={HALO_SIZE / 2}
                fill="url(#langHalo)"
              />
            </Svg>
          </Animated.View>
          <Animated.View style={ringStyle}>
            <Image source={ring} style={styles.ring} accessibilityIgnoresInvertColors />
          </Animated.View>
        </View>

        <View style={styles.words}>
          <Animated.View style={[styles.word, fromStyle]}>
            <Text style={[styles.name, from === 'hi' && styles.nameHi]}>{LANGUAGE_NAME[from]}</Text>
          </Animated.View>
          <Animated.View style={[styles.word, toStyle]}>
            <Text style={[styles.name, target === 'hi' && styles.nameHi]}>
              {LANGUAGE_NAME[target]}
            </Text>
          </Animated.View>
        </View>

        <View style={styles.rule} />
        <Animated.View style={toStyle}>
          <Text style={[styles.caption, target === 'hi' && styles.captionHi]}>
            {t('settings.languageSwitched', { lng: target })}
          </Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) => ({
  root: { ...StyleSheet.absoluteFill, backgroundColor: colors.ground, zIndex: 1000 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  ringBox: { width: RING_SIZE, height: RING_SIZE, marginBottom: 28 },
  halo: {
    position: 'absolute',
    left: (RING_SIZE - HALO_SIZE) / 2,
    top: (RING_SIZE - HALO_SIZE) / 2,
    width: HALO_SIZE,
    height: HALO_SIZE,
  },
  ring: { width: RING_SIZE, height: RING_SIZE },
  // Both names share one slot so they cross in place.
  words: { height: 60, width: 280, overflow: 'hidden' },
  word: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  name: {
    fontFamily: fontFamily.serif400,
    fontSize: 40,
    lineHeight: 50,
    letterSpacing: 0.5,
    color: colors.maroon,
  },
  nameHi: { fontFamily: fontFamily.devanagari400, letterSpacing: 0 },
  rule: {
    width: 44,
    height: 1.5,
    marginTop: 12,
    marginBottom: 14,
    borderRadius: 1,
    backgroundColor: colors.saffron,
  },
  caption: {
    fontFamily: fontFamily.sans600,
    fontSize: 12,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  // Tracked-out letter-spacing breaks Devanagari conjuncts (see labelStyle).
  captionHi: { fontSize: 14, letterSpacing: 0 },
}));
