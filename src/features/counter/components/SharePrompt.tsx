import React, { useEffect } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { ShareIcon } from '@/shared/components/icons';
import { fontFamily, makeStyles, radius, useColors } from '@/shared/theme';

export const SHARE_PROMPT_MS = 6000;

type Props = { onPress: () => void; onTimeout: () => void };

/**
 * A small "share this moment" pill offered after a milestone celebration.
 * Sits at the top of the counter, away from the tap button, so counting
 * carries on undisturbed; it leaves on its own after a few seconds.
 */
export function SharePrompt({ onPress, onTimeout }: Props) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(0);

  useEffect(() => {
    shown.value = withTiming(1, { duration: 260 });
    const timer = setTimeout(onTimeout, SHARE_PROMPT_MS);
    return () => clearTimeout(timer);
    // One prompt per mount; a new milestone remounts it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: reduceMotion ? 0 : (1 - shown.value) * -8 }],
  }));

  return (
    <Animated.View style={[styles.wrap, style]}>
      <TouchableOpacity
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={t('counter.sharePrompt')}
        style={styles.pill}
      >
        <ShareIcon size={16} color={colors.ground} />
        <Text style={styles.text}>{t('counter.sharePrompt')}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) => ({
  wrap: { position: 'absolute', top: 8, left: 0, right: 0, alignItems: 'center' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    backgroundColor: colors.maroon,
    shadowColor: colors.maroon,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  text: { fontFamily: fontFamily.sans700, fontSize: 13, color: colors.ground },
}));
