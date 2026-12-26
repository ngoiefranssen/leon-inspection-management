import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Shadows, Radius } from '@/theme';
import { labelForTruckType, type Truck } from '@/types';

const STATUS_CONFIG = {
  active: { label: 'Active', color: Colors.success, bg: Colors.successSurface, icon: 'check-circle' },
  inactive: { label: 'Inactive', color: Colors.textTertiary, bg: Colors.surfaceVariant, icon: 'circle-off-outline' },
  in_transit: { label: 'In Transit', color: Colors.info, bg: Colors.infoSurface, icon: 'truck-fast' },
  under_inspection: { label: 'Inspection', color: Colors.warning, bg: Colors.warningSurface, icon: 'clipboard-check' },
  maintenance: { label: 'Maintenance', color: Colors.error, bg: Colors.errorSurface, icon: 'wrench' },
} as const;

type Props = {
  truck: Truck;
  onPress: (truck: Truck) => void;
  onEdit?: (truck: Truck) => void;
  onDelete?: (truck: Truck) => void;
  compact?: boolean;
};

export const TruckCard: React.FC<Props> = ({ truck, onPress, onEdit, onDelete, compact = false }) => {
  const status = STATUS_CONFIG[truck.status];
  const hasExtra = !!(truck.operatorName || truck.warehouseName || truck.make || truck.model || truck.year || truck.capacity);

  return (
    <View style={styles.card}>
      <TouchableOpacity
        onPress={() => onPress(truck)}
        accessibilityRole="button"
        accessibilityLabel={`Truck ${truck.name || truck.truckNumber}`}
      >
      <View style={styles.header}>
        {truck.truckPhoto?.uri ? (
          <Image source={{ uri: truck.truckPhoto.uri }} style={styles.iconBox} />
        ) : (
          <View style={styles.iconBox}>
            <MaterialCommunityIcons name="truck" size={24} color={Colors.onPrimary} />
          </View>
        )}
        <View style={styles.titleGroup}>
          <Text style={styles.truckNumber}>{truck.name || truck.truckNumber}</Text>
          <Text style={styles.trailerNumber}>
            {truck.klot ? `KLOT ${truck.klot}` : ''}
            {truck.truckType ? `${truck.klot ? ' · ' : ''}${labelForTruckType(truck.truckType)}` : ''}
            {truck.trailerNumber ? `${truck.truckType || truck.klot ? ' · ' : ''}${truck.trailerNumber}` : ''}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
          <MaterialCommunityIcons name={status.icon as any} size={12} color={status.color} />
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      {!compact && hasExtra && (
        <>
          <View style={styles.divider} />
          {(truck.operatorName || truck.warehouseName) ? (
            <View style={styles.details}>
              {truck.operatorName ? (
                <View style={styles.detailItem}>
                  <MaterialCommunityIcons name="account" size={14} color={Colors.textTertiary} />
                  <Text style={styles.detailText}>{truck.operatorName}</Text>
                </View>
              ) : null}
              {truck.warehouseName ? (
                <View style={styles.detailItem}>
                  <MaterialCommunityIcons name="warehouse" size={14} color={Colors.textTertiary} />
                  <Text style={styles.detailText}>{truck.warehouseName}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
          {(truck.make || truck.model || truck.year || truck.capacity) ? (
            <View style={styles.meta}>
              <Text style={styles.metaText}>{[truck.make, truck.model].filter(Boolean).join(' ')}{truck.year ? ` · ${truck.year}` : ''}</Text>
              {truck.capacity ? <Text style={styles.metaText}>{truck.capacity}t</Text> : null}
            </View>
          ) : null}
        </>
      )}
      </TouchableOpacity>

      {(onEdit || onDelete) && (
        <View style={styles.actions}>
          {onEdit && (
            <TouchableOpacity style={styles.actionBtn} onPress={() => onEdit(truck)} accessibilityRole="button" accessibilityLabel={`Edit ${truck.name || truck.truckNumber}`}>
              <MaterialCommunityIcons name="pencil" size={18} color={Colors.primary} />
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity style={styles.actionBtn} onPress={() => onDelete(truck)} accessibilityRole="button" accessibilityLabel={`Delete ${truck.name || truck.truckNumber}`}>
              <MaterialCommunityIcons name="delete" size={18} color={Colors.error} />
              <Text style={[styles.actionText, { color: Colors.error }]}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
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
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  titleGroup: { flex: 1 },
  truckNumber: { ...Typography.titleSmall, color: Colors.textPrimary },
  trailerNumber: { ...Typography.bodySmall, color: Colors.textSecondary },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    gap: 4,
  },
  statusText: { ...Typography.labelSmall },
  divider: { height: 1, backgroundColor: Colors.divider, marginVertical: Spacing.sm },
  details: { flexDirection: 'row', gap: Spacing.base },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  detailText: { ...Typography.bodySmall, color: Colors.textSecondary, flex: 1 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.xs },
  metaText: { ...Typography.labelSmall, color: Colors.textTertiary },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.sm, marginTop: Spacing.sm },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.sm, paddingVertical: 6 },
  actionText: { ...Typography.labelMedium, color: Colors.primary },
});
