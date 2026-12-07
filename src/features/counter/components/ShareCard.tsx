import React, { forwardRef } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { fontFamily } from '@/shared/theme';
import type { Mantra } from '@/shared/types/models';

const beadImage = require('../../../../assets/images/rudraksha-bead.png');
const appIcon = require('../../../../assets/icon.png');

/** What the card celebrates; picks the headline number and its label. */
export type ShareMoment = {
  kind: 'streak' | 'today' | 'sankalpa';
  value: number;
  mantra: Mantra | undefined;
};

/** On-screen size; captured at 3x (1080×1350), the 4:5 shape feeds and stories crop well. */
export const SHARE_CARD_WIDTH = 300;
export const SHARE_CARD_HEIGHT = 375;

// A fixed brand palette rather than the app theme: the image should look the
// same whichever theme the sharer uses.
const C = {
  ground: '#FBF4EA',
  ink: '#3A1D16',
  muted: '#7A5F50',
  maroon: '#6B2F25',
  saffron: '#F0A254',
  band: '#6B2F25',
  onBand: '#FBF4EA',
  onBandMuted: '#E7C9A8',
};

type Props = { moment: ShareMoment; name: string; date: string };

/**
 * The shareable image: the mantra in Devanagari, the milestone number, and
 * how to find Mantrika. Rendered visibly in the share sheet and captured from
 * there (off-screen views capture blank on some Android devices).
 */
export const ShareCard = forwardRef<View, Props>(function ShareCard({ moment, name, date }, ref) {
  const { t } = useTranslation();
  const { mantra } = moment;
  const isCustom = !!mantra && mantra.id.startsWith('custom-');
  const headline = mantra ? (isCustom ? mantra.name : mantra.deva || mantra.name) : '';
  const subline = mantra && !isCustom && mantra.deva ? mantra.chant : '';

  const label =
    moment.kind === 'streak'
      ? t('share.streakLabel')
      : moment.kind === 'sankalpa'
        ? t('share.sankalpaLabel')
        : t('share.todayLabel');

  return (
    <View ref={ref} collapsable={false} style={styles.card}>
      <View style={styles.top}>
        <Image source={appIcon} style={styles.icon} />
        <Text style={styles.brand}>MANTRIKA</Text>
      </View>

      <View style={styles.middle}>
        <Text
          style={[styles.mantra, isCustom ? styles.mantraLatin : styles.mantraDeva]}
          numberOfLines={2}
          adjustsFontSizeToFit
        >
          {headline}
        </Text>
        {subline ? (
          <Text style={styles.chant} numberOfLines={1}>
            {subline}
          </Text>
        ) : null}

        <View style={styles.countRow}>
          <Image source={beadImage} style={styles.bead} />
          <Text style={styles.count}>{moment.value.toLocaleString()}</Text>
        </View>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.byline}>
          {name} · {date}
        </Text>
      </View>

      <View style={styles.band}>
        <Text style={styles.cta}>{t('share.cta')}</Text>
        <Text style={styles.store}>{t('share.store')}</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    width: SHARE_CARD_WIDTH,
    height: SHARE_CARD_HEIGHT,
    backgroundColor: C.ground,
    borderRadius: 18,
    overflow: 'hidden',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 18,
  },
  icon: { width: 22, height: 22, borderRadius: 6 },
  brand: { fontFamily: fontFamily.sans700, fontSize: 12, letterSpacing: 3, color: C.maroon },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  mantra: { textAlign: 'center', color: C.ink },
  mantraDeva: { fontFamily: fontFamily.devanagari400, fontSize: 30, lineHeight: 44 },
  mantraLatin: { fontFamily: fontFamily.serif400Italic, fontSize: 28, lineHeight: 34 },
  chant: {
    marginTop: 2,
    fontFamily: fontFamily.serif400Italic,
    fontSize: 15,
    color: C.muted,
  },
  countRow: { marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 10 },
  bead: { width: 34, height: 34, borderRadius: 17 },
  count: { fontFamily: fontFamily.serif400, fontSize: 56, lineHeight: 64, color: C.maroon },
  label: {
    fontFamily: fontFamily.sans600,
    fontSize: 13,
    color: C.ink,
    textAlign: 'center',
  },
  byline: { marginTop: 10, fontFamily: fontFamily.sans500, fontSize: 11, color: C.muted },
  band: {
    backgroundColor: C.band,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  cta: { fontFamily: fontFamily.serif400Italic, fontSize: 17, color: C.onBand },
  store: {
    marginTop: 2,
    fontFamily: fontFamily.sans600,
    fontSize: 11,
    letterSpacing: 0.5,
    color: C.onBandMuted,
  },
});
