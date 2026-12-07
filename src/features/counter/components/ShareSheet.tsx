import * as Sharing from 'expo-sharing';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Text, TouchableOpacity, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { useTranslation } from 'react-i18next';

import {
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
  ShareCard,
  type ShareMoment,
} from '@/features/counter/components/ShareCard';
import { useSettingsStore } from '@/shared/store/useSettingsStore';
import { fontFamily, makeStyles, radius, spacing } from '@/shared/theme';

type Props = { moment: ShareMoment | null; onClose: () => void };

const CAPTURE_SCALE = 3.6; // 300×375 → 1080×1350

/** Previews the milestone card and hands the captured image to the system share sheet. */
export function ShareSheet({ moment, onClose }: Props) {
  const styles = useStyles();
  const { t, i18n } = useTranslation();
  const name = useSettingsStore((s) => s.name);
  const cardRef = useRef<View>(null);
  const [busy, setBusy] = useState(false);

  const date = new Date().toLocaleDateString(i18n.language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const share = async () => {
    if (!cardRef.current || busy) return;
    setBusy(true);
    try {
      const uri = await captureRef(cardRef, {
        format: 'png',
        width: SHARE_CARD_WIDTH * CAPTURE_SCALE,
        height: SHARE_CARD_HEIGHT * CAPTURE_SCALE,
        result: 'tmpfile',
      });
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: t('share.dialogTitle'),
        UTI: 'public.png',
      });
      onClose();
    } catch {
      Alert.alert(t('share.failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={!!moment} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        {moment ? <ShareCard ref={cardRef} moment={moment} name={name} date={date} /> : null}
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={onClose}
            accessibilityRole="button"
            style={styles.secondary}
            hitSlop={8}
          >
            <Text style={styles.secondaryText}>{t('settings.done')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => void share()}
            accessibilityRole="button"
            disabled={busy}
            style={styles.primary}
          >
            {busy ? (
              <ActivityIndicator color="#FBF4EA" />
            ) : (
              <Text style={styles.primaryText}>{t('settings.shareTitle')}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((colors) => ({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20,10,6,0.72)',
    padding: spacing.lg,
  },
  actions: {
    marginTop: spacing.lg,
    width: SHARE_CARD_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  secondary: { paddingVertical: 12, paddingHorizontal: 8 },
  secondaryText: { fontFamily: fontFamily.sans600, fontSize: 15, color: '#E7C9A8' },
  primary: {
    minWidth: 150,
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: colors.saffronDark,
  },
  primaryText: { fontFamily: fontFamily.sans700, fontSize: 15, color: '#FBF4EA' },
}));
