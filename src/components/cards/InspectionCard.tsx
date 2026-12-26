import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Shadows, Radius } from '@/theme';
import type { Inspection } from '@/types';
import { formatDistanceToNow } from 'date-fns';

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: Colors.warning, bg: Colors.warningSurface },
  in_progress: { label: 'In Progress', color: Colors.info, bg: Colors.infoSurface },
  completed: { label: 'Completed', color: Colors.success, bg: Colors.successSurface },
  failed: { label: 'Failed', color: Colors.error, bg: Colors.errorSurface },
  cancelled: { label: 'Cancelled', color: Colors.textTertiary, bg: Colors.surfaceVariant },
} as const;

type Props = { inspection: Inspection; onPress: (i: Inspection) => void };

export const InspectionCard: React.FC<Props> = ({ inspection, onPress }) => {
  const status = STATUS_CONFIG[inspection.status];
  const timeAgo = formatDistanceToNow(new Date(inspection.createdAt), { addSuffix: true });

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(inspection)}
      accessibilityRole="button"
      accessibilityLabel={`Inspection for truck ${inspection.truckNumber}`}
    >
      <View style={styles.header}>
        <View style={[styles.iconBox, { backgroundColor: status.bg }]}>
          <MaterialCommunityIcons name="clipboard-check" size={22} color={status.color} />
        </View>
        <View style={styles.info}>
          <Text style={styles.truckNumber}>{inspection.truckNumber}</Text>
          <Text style={styles.inspector}>{inspection.inspectorName}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: status.bg }]}>
          <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>
      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <MaterialCommunityIcons name="package-variant" size={13} color={Colors.textTertiary} />
          <Text style={styles.footerText}>{inspection.totalRecords} records</Text>
        </View>
        <View style={styles.footerItem}>
          <MaterialCommunityIcons name="warehouse" size={13} color={Colors.textTertiary} />
          <Text style={styles.footerText}>{inspection.warehouseName}</Text>
        </View>
        <Text style={styles.time}>{timeAgo}</Text>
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
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  iconBox: { width: 44, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  truckNumber: { ...Typography.titleSmall, color: Colors.textPrimary },
  inspector: { ...Typography.bodySmall, color: Colors.textSecondary },
  badge: { paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: Radius.full },
  badgeText: { ...Typography.labelSmall },
  footer: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { ...Typography.labelSmall, color: Colors.textTertiary },
  time: { ...Typography.labelSmall, color: Colors.textTertiary, marginLeft: 'auto' },
});
