import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { getTodayPresenceStatus, usePresenceStore } from '@/store/presenceStore';
import { useAuthStore } from '@/store';

type ActionItem = {
  key: string;
  label: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  href?: string;
  onPress?: () => void;
  badge?: boolean;
};

type Props = {
  onPresencePress: () => void;
  onOvertimePress: () => void;
  onAbsencesPress: () => void;
};

export function DashboardSpeedDial({ onPresencePress, onOvertimePress, onAbsencesPress }: Props) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const records = usePresenceStore((s) => s.records);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const userCode = user?.email ?? user?.id;
  const presenceStatus = getTodayPresenceStatus(records, userCode, now);
  const showPresenceAction = presenceStatus === 'not_scanned' || presenceStatus === 'checkout_due';
  const checkoutDue = presenceStatus === 'checkout_due';

  const actions: ActionItem[] = [
    {
      key: 'overtime',
      label: 'Heures supplémentaires',
      icon: 'clock-outline',
      onPress: onOvertimePress,
    },
    {
      key: 'absences',
      label: 'Gestion des absences',
      icon: 'asterisk',
      onPress: onAbsencesPress,
    },
    ...(showPresenceAction
      ? [{
          key: 'presence',
          label: checkoutDue ? 'Présence · Sortie 18h00' : 'Présence',
          icon: 'qrcode-scan' as const,
          onPress: onPresencePress,
          badge: checkoutDue,
        }]
      : []),
  ];

  const handleSelect = (item: ActionItem) => {
    setOpen(false);
    if (item.onPress) {
      item.onPress();
      return;
    }
    if (item.href) router.push(item.href as never);
  };

  return (
    <>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <Pressable
            style={styles.backdrop}
            onPress={() => setOpen(false)}
            accessibilityLabel="Fermer les actions rapides"
          />
          <View style={styles.menuContainer} pointerEvents="box-none">
            <View style={styles.actionsColumn}>
              {actions.map((item) => (
                <TouchableOpacity
                  key={item.key}
                  style={styles.actionRow}
                  onPress={() => handleSelect(item)}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                >
                  <View style={[styles.labelPill, item.badge && styles.labelPillAlert]}>
                    <Text style={[styles.labelText, item.badge && styles.labelTextAlert]}>
                      {item.label}
                    </Text>
                  </View>
                  <View style={[styles.actionIconBtn, item.badge && styles.actionIconBtnAlert]}>
                    <MaterialCommunityIcons name={item.icon} size={22} color={Colors.textInverse} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.fab}
              onPress={() => setOpen(false)}
              accessibilityRole="button"
              accessibilityLabel="Fermer le menu"
            >
              <MaterialCommunityIcons name="close" size={28} color={Colors.textInverse} />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {!open ? (
        <View style={styles.fabAnchor} pointerEvents="box-none">
          <TouchableOpacity
            style={styles.fab}
            onPress={() => {
              setNow(new Date());
              setOpen(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Actions rapides : heures supplémentaires, absences, présence"
          >
            <MaterialCommunityIcons name="plus" size={28} color={Colors.textInverse} />
            {checkoutDue ? <View style={styles.dueDot} /> : null}
          </TouchableOpacity>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1 },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(13, 13, 43, 0.45)',
  },
  menuContainer: {
    position: 'absolute',
    right: Spacing.base,
    bottom: 92,
    alignItems: 'flex-end',
    gap: Spacing.base,
  },
  fabAnchor: {
    position: 'absolute',
    right: Spacing.base,
    bottom: 92,
  },
  actionsColumn: {
    alignItems: 'flex-end',
    gap: Spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  labelPill: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    ...Shadows.md,
  },
  labelPillAlert: {
    borderWidth: 1,
    borderColor: Colors.secondaryContainer,
    backgroundColor: Colors.secondarySurface,
  },
  labelText: {
    ...Typography.labelLarge,
    color: Colors.textPrimary,
  },
  labelTextAlert: {
    color: Colors.secondary,
  },
  actionIconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.md,
  },
  actionIconBtnAlert: {
    backgroundColor: Colors.primary,
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.xl,
  },
  dueDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.error,
    borderWidth: 2,
    borderColor: Colors.textInverse,
  },
});
