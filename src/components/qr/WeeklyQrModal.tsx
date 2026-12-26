import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import {
  formatRemainingValidity,
  QR_VALIDITY_DAYS,
  useWeeklyQrStore,
} from '@/store/weeklyQrStore';
import { useUIStore } from '@/store';

type Props = {
  visible: boolean;
  onClose: () => void;
};

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function WeeklyQrModal({ visible, onClose }: Props) {
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const current = useWeeklyQrStore((s) => s.current);
  const ensureCurrent = useWeeklyQrStore((s) => s.ensureCurrent);
  const regenerate = useWeeklyQrStore((s) => s.regenerate);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!visible) return undefined;
    ensureCurrent(new Date());
    setNow(new Date());
    const timer = setInterval(() => {
      const tick = new Date();
      ensureCurrent(tick);
      setNow(tick);
    }, 30000);
    return () => clearInterval(timer);
  }, [ensureCurrent, visible]);

  const copyToken = async () => {
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(current.token);
      }
      showSnackbar(`Code copié : ${current.token}`, 'success');
    } catch {
      showSnackbar(current.token, 'info');
    }
  };

  const handleRegenerate = () => {
    regenerate(new Date());
    setNow(new Date());
    showSnackbar('Nouveau QR code généré (valide 7 jours)', 'success');
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>QR Code de la semaine</Text>
            <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel="Fermer">
              <MaterialCommunityIcons name="close" size={22} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.qrBox}>
            <MaterialCommunityIcons name="qrcode" size={88} color={Colors.primary} />
            <Text style={styles.token} selectable>{current.token}</Text>
            <View style={styles.validityPill}>
              <MaterialCommunityIcons name="calendar-clock" size={16} color={Colors.success} />
              <Text style={styles.validityText}>{formatRemainingValidity(current, now)}</Text>
            </View>
          </View>

          <View style={styles.meta}>
            <Text style={styles.metaLine}>
              Généré le : <Text style={styles.metaBold}>{formatDateTime(current.createdAt)}</Text>
            </Text>
            <Text style={styles.metaLine}>
              Expire le : <Text style={styles.metaBold}>{formatDateTime(current.expiresAt)}</Text>
            </Text>
            <Text style={styles.note}>
              Validité : {QR_VALIDITY_DAYS} jours. Passé ce délai, un nouveau QR code est généré automatiquement et l’ancien n’est plus accepté.
            </Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => { void copyToken(); }} accessibilityRole="button">
              <MaterialCommunityIcons name="content-copy" size={18} color={Colors.primary} />
              <Text style={styles.secondaryBtnText}>Copier le code</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryBtn} onPress={handleRegenerate} accessibilityRole="button">
              <MaterialCommunityIcons name="refresh" size={18} color={Colors.textInverse} />
              <Text style={styles.primaryBtnText}>Nouveau QR</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.base,
    backgroundColor: 'rgba(13,13,43,0.45)',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    padding: Spacing.base,
    ...Shadows.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  title: { ...Typography.titleMedium, color: Colors.textPrimary },
  qrBox: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.base,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.primarySurface,
    backgroundColor: Colors.background,
    gap: Spacing.sm,
  },
  token: {
    ...Typography.labelLarge,
    color: Colors.primary,
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  validityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.successSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  validityText: { ...Typography.labelMedium, color: Colors.success },
  meta: { marginTop: Spacing.md, gap: 4 },
  metaLine: { ...Typography.bodySmall, color: Colors.textSecondary },
  metaBold: { color: Colors.textPrimary, fontWeight: '600' },
  note: { ...Typography.bodySmall, color: Colors.textTertiary, marginTop: Spacing.xs },
  actions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: Radius.full,
    paddingVertical: Spacing.sm,
  },
  secondaryBtnText: { ...Typography.labelMedium, color: Colors.primary },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingVertical: Spacing.sm,
  },
  primaryBtnText: { ...Typography.labelMedium, color: Colors.textInverse },
});
