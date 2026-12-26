import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { SkeletonCard, ErrorState } from '@/components/feedback/States';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { TruckService } from '@/services/truck.service';
import { useUIStore } from '@/store';
import { format } from 'date-fns';
import { labelForTruckType } from '@/types';

const STATUS_CONFIG = {
  active: { label: 'Active', color: Colors.success, bg: Colors.successSurface },
  inactive: { label: 'Inactive', color: Colors.textTertiary, bg: Colors.surfaceVariant },
  in_transit: { label: 'In Transit', color: Colors.info, bg: Colors.infoSurface },
  under_inspection: { label: 'Under Inspection', color: Colors.warning, bg: Colors.warningSurface },
  maintenance: { label: 'Maintenance', color: Colors.error, bg: Colors.errorSurface },
} as const;

function InfoRow({ icon, label, value }: { icon: string; label: string; value?: string }) {
  return (
    <View style={infoStyles.row}>
      <MaterialCommunityIcons name={icon as any} size={18} color={Colors.textTertiary} />
      <View style={infoStyles.info}>
        <Text style={infoStyles.label}>{label}</Text>
        <Text style={infoStyles.value}>{value ?? '—'}</Text>
      </View>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  info: { flex: 1 },
  label: { ...Typography.labelSmall, color: Colors.textTertiary },
  value: { ...Typography.bodyMedium, color: Colors.textPrimary },
});

export default function TruckDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: truck, isLoading, isError } = useQuery({
    queryKey: ['truck', id],
    queryFn: () => TruckService.getById(id),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => TruckService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trucks'] });
      showSnackbar('Truck deleted successfully', 'success');
      router.back();
    },
    onError: () => showSnackbar('Failed to delete truck', 'error'),
  });

  if (isLoading) return <View style={styles.root}><SkeletonCard lines={6} /></View>;
  if (isError || !truck) return <ErrorState message="Truck not found" onRetry={() => router.back()} />;

  const status = STATUS_CONFIG[truck.status];

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Go back">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => router.push(`/(app)/trucks/${id}/history` as any)}
              style={styles.headerActionBtn}
              accessibilityRole="button"
              accessibilityLabel="View truck history"
            >
              <MaterialCommunityIcons name="history" size={22} color={Colors.textInverse} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push(`/(app)/trucks/${id}/edit` as any)}
              style={styles.headerActionBtn}
              accessibilityRole="button"
              accessibilityLabel="Edit truck"
            >
              <MaterialCommunityIcons name="pencil" size={22} color={Colors.textInverse} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setConfirmDelete(true)}
              style={styles.headerActionBtn}
              accessibilityRole="button"
              accessibilityLabel="Delete truck"
            >
              <MaterialCommunityIcons name="delete" size={22} color="rgba(255,100,100,0.9)" />
            </TouchableOpacity>
          </View>
        </View>

        {truck.truckPhoto?.uri ? (
          <Image source={{ uri: truck.truckPhoto.uri }} style={styles.truckPhoto} />
        ) : (
          <View style={styles.truckIcon}>
            <MaterialCommunityIcons name="truck" size={48} color={Colors.textInverse} />
          </View>
        )}
        <Text style={styles.truckNumber}>{truck.name || truck.truckNumber}</Text>
        <Text style={styles.licensePlate}>{truck.name ? truck.truckNumber : truck.licensePlate}</Text>
        <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Vehicle Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Vehicle Details</Text>
          {truck.name ? <InfoRow icon="truck" label="Truck name" value={truck.name} /> : null}
          <InfoRow icon="shape" label="Truck type" value={labelForTruckType(truck.truckType)} />
          {truck.klot ? <InfoRow icon="barcode" label="KLOT" value={truck.klot} /> : null}
          {truck.comment ? <InfoRow icon="comment-text-outline" label="Commentaire" value={truck.comment} /> : null}
          <InfoRow icon="identifier" label="Reference" value={truck.truckNumber} />
          <InfoRow icon="truck" label="Truck Number" value={truck.trailerNumber || undefined} />
          <InfoRow icon="tag" label="License Plate" value={truck.licensePlate} />
          <InfoRow icon="factory" label="Make / Model" value={`${truck.make ?? '—'} ${truck.model ?? ''}`} />
          <InfoRow icon="calendar" label="Year" value={truck.year?.toString()} />
          <InfoRow icon="palette" label="Color" value={truck.color} />
          <InfoRow icon="weight-kilogram" label="Capacity" value={truck.capacity ? `${truck.capacity} tonnes` : undefined} />
        </View>

        {/* Assignment Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Assignment</Text>
          <InfoRow icon="account" label="Operator" value={truck.operatorName} />
          <InfoRow icon="warehouse" label="Warehouse" value={truck.warehouseName} />
          <InfoRow icon="domain" label="Department" value={truck.departmentName} />
          <InfoRow icon="flag" label="Country" value={truck.countryName} />
        </View>

        {/* Timeline */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Timeline</Text>
          <InfoRow icon="calendar-check" label="Registration Date" value={format(new Date(truck.registrationDate), 'dd MMM yyyy')} />
          {truck.lastInspectionDate && (
            <InfoRow icon="clipboard-check" label="Last Inspection" value={format(new Date(truck.lastInspectionDate), 'dd MMM yyyy HH:mm')} />
          )}
          {truck.lastWeighbridgeDate && (
            <InfoRow icon="scale" label="Last Weighbridge" value={format(new Date(truck.lastWeighbridgeDate), 'dd MMM yyyy HH:mm')} />
          )}
          <InfoRow icon="clock-edit" label="Last Updated" value={format(new Date(truck.updatedAt), 'dd MMM yyyy HH:mm')} />
        </View>

        {truck.notes && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Notes</Text>
            <Text style={styles.notes}>{truck.notes}</Text>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: Colors.tertiarySurface }]}
            onPress={() => router.push('/(app)/inspection/create')}
            accessibilityRole="button"
            accessibilityLabel="Start inspection"
          >
            <MaterialCommunityIcons name="clipboard-plus" size={28} color={Colors.tertiary} />
            <Text style={[styles.actionCardText, { color: Colors.tertiary }]}>Start Inspection</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: Colors.warningSurface }]}
            onPress={() => router.push('/(app)/weighbridge/create')}
            accessibilityRole="button"
            accessibilityLabel="Weighbridge entry"
          >
            <MaterialCommunityIcons name="scale" size={28} color={Colors.warning} />
            <Text style={[styles.actionCardText, { color: Colors.warning }]}>Weighbridge</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete Truck"
        message={`Delete ${truck.name || truck.truckNumber}? This cannot be undone.`}
        confirmLabel={deleteMutation.isPending ? 'Deleting…' : 'Delete'}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => deleteMutation.mutate()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base, alignItems: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch', marginBottom: Spacing.base },
  backBtn: { padding: Spacing.xs },
  headerActions: { flexDirection: 'row', gap: Spacing.xs },
  headerActionBtn: { padding: Spacing.sm },
  truckIcon: { width: 80, height: 80, borderRadius: Radius['2xl'], backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  truckPhoto: { width: 120, height: 88, borderRadius: Radius.lg, marginBottom: Spacing.sm, borderWidth: 2, borderColor: 'rgba(255,255,255,0.45)' },
  truckNumber: { ...Typography.headlineSmall, color: Colors.textInverse },
  licensePlate: { ...Typography.bodyMedium, color: 'rgba(255,255,255,0.8)', marginBottom: Spacing.sm },
  statusBadge: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: Radius.full },
  statusText: { ...Typography.labelMedium },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.base },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.base, marginBottom: Spacing.md, ...Shadows.card, borderWidth: 1, borderColor: Colors.cardBorder },
  cardTitle: { ...Typography.titleSmall, color: Colors.textPrimary, marginBottom: Spacing.sm },
  notes: { ...Typography.bodyMedium, color: Colors.textSecondary },
  actionsRow: { flexDirection: 'row', gap: Spacing.md },
  actionCard: { flex: 1, borderRadius: Radius.card, padding: Spacing.base, alignItems: 'center', gap: Spacing.xs, ...Shadows.sm },
  actionCardText: { ...Typography.labelMedium, textAlign: 'center' },
});
