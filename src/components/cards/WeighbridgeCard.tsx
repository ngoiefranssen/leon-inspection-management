import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Shadows, Radius } from '@/theme';
import type { WeighbridgeEntry } from '@/types';
import { formatDistanceToNow } from 'date-fns';

type Props = { entry: WeighbridgeEntry; onPress: (e: WeighbridgeEntry) => void };

export const WeighbridgeCard: React.FC<Props> = ({ entry, onPress }) => {
  const isCompleted = entry.status === 'completed';
  const timeAgo = formatDistanceToNow(new Date(entry.weighedAt), { addSuffix: true });

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(entry)}
      accessibilityRole="button"
      accessibilityLabel={`Weighbridge entry for truck ${entry.truckNumber}`}
    >
      <View style={styles.header}>
        <View style={styles.iconBox}>
          <MaterialCommunityIcons name="scale" size={22} color={Colors.onPrimary} />
        </View>
        <View style={styles.info}>
          <Text style={styles.ref}>{entry.referenceNumber ?? entry.id}</Text>
          <Text style={styles.truck}>{entry.truckNumber} · {entry.trailerNumber}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: isCompleted ? Colors.successSurface : Colors.warningSurface }]}>
          <Text style={[styles.badgeText, { color: isCompleted ? Colors.success : Colors.warning }]}>
            {isCompleted ? 'Completed' : 'Pending'}
          </Text>
        </View>
      </View>
      <View style={styles.weights}>
        <View style={styles.weightItem}>
          <Text style={styles.weightLabel}>Gross</Text>
          <Text style={styles.weightValue}>{(entry.grossWeight / 1000).toFixed(2)}t</Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.weightItem}>
          <Text style={styles.weightLabel}>Tare</Text>
          <Text style={styles.weightValue}>{(entry.tareWeight / 1000).toFixed(2)}t</Text>
        </View>
        <View style={styles.separator} />
        <View style={[styles.weightItem, styles.netWeight]}>
          <Text style={[styles.weightLabel, { color: Colors.primary }]}>Net</Text>
          <Text style={[styles.weightValue, { color: Colors.primary }]}>{(entry.netWeight / 1000).toFixed(2)}t</Text>
        </View>
      </View>
      <View style={styles.footer}>
        <MaterialCommunityIcons name="account" size={13} color={Colors.textTertiary} />
        <Text style={styles.footerText}>{entry.operatorName}</Text>
        <Text style={[styles.footerText, { marginLeft: 'auto' }]}>{timeAgo}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  iconBox: { width: 44, height: 44, borderRadius: Radius.md, backgroundColor: Colors.primaryContainer, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  ref: { ...Typography.titleSmall, color: Colors.textPrimary },
  truck: { ...Typography.bodySmall, color: Colors.textSecondary },
  badge: { paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: Radius.full },
  badgeText: { ...Typography.labelSmall },
  weights: { flexDirection: 'row', backgroundColor: Colors.background, borderRadius: Radius.md, padding: Spacing.sm, marginBottom: Spacing.sm },
  weightItem: { flex: 1, alignItems: 'center' },
  netWeight: { backgroundColor: Colors.primarySurface, borderRadius: Radius.sm, padding: 4 },
  weightLabel: { ...Typography.labelSmall, color: Colors.textTertiary },
  weightValue: { ...Typography.titleSmall, color: Colors.textPrimary },
  separator: { width: 1, backgroundColor: Colors.divider },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { ...Typography.labelSmall, color: Colors.textTertiary },
});
