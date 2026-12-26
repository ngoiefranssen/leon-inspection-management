import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { BurgerButton } from '@/components/layout/BurgerMenu';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState } from '@/components/feedback/States';
import { DateRangeFilterField } from '@/components/forms/DateRangeFilterField';
import { SearchBar } from '@/components/forms/SearchBar';
import {
  formatHours,
  OVERTIME_STATUS_LABEL,
  useOvertimeStore,
  type OvertimePaymentStatus,
  type OvertimeRecord,
} from '@/store/overtimeStore';
import { useUIStore } from '@/store';
import { formatFilterDate } from '@/utils/dateFilter';
import { getPayrollPeriod, isDateKeyInRange } from '@/utils/payrollPeriod';

type StatusFilter = OvertimePaymentStatus | 'all';

const STATUS_FILTERS: { label: string; value: StatusFilter }[] = [
  { label: 'Tous', value: 'all' },
  { label: 'Payé', value: 'paid' },
  { label: 'Non payé', value: 'unpaid' },
  { label: 'En attente', value: 'pending' },
];

function statusStyles(status: OvertimePaymentStatus) {
  if (status === 'paid') {
    return { icon: 'cash-check' as const, color: Colors.success, box: styles.iconDone, badge: styles.badgeDone, text: styles.badgeTextDone };
  }
  if (status === 'unpaid') {
    return { icon: 'cash-remove' as const, color: Colors.error, box: styles.iconUnpaid, badge: styles.badgeUnpaid, text: styles.badgeTextUnpaid };
  }
  return { icon: 'clock-outline' as const, color: Colors.secondary, box: styles.iconOpen, badge: styles.badgeOpen, text: styles.badgeTextOpen };
}

export function OvertimeScreen() {
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const records = useOvertimeStore((s) => s.records);
  const setStatus = useOvertimeStore((s) => s.setStatus);
  const deleteRecord = useOvertimeStore((s) => s.deleteRecord);

  const initialPeriod = getPayrollPeriod();
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState(initialPeriod.from);
  const [toDate, setToDate] = useState(initialPeriod.to);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [pendingDelete, setPendingDelete] = useState<OvertimeRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((item) => {
      if (!isDateKeyInRange(item.dateKey, fromDate, toDate)) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (q) {
        const haystack = `${item.name} ${item.code} ${item.dateKey} ${item.comment}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [records, search, fromDate, toDate, statusFilter]);

  const totalHours = useMemo(
    () => filtered.reduce((sum, item) => sum + item.hours, 0),
    [filtered],
  );

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <BurgerButton />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>HEURES SUPPLÉMENTAIRES</Text>
            <Text style={styles.headerSub}>
              {filtered.length} enregistrement{filtered.length > 1 ? 's' : ''} · Total : {formatHours(totalHours)}
            </Text>
          </View>
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un nom, commentaire…"
          accessibilityLabel="Rechercher une heure supplémentaire"
          style={styles.searchBar}
        />
      </LinearGradient>

      <DateRangeFilterField
        from={fromDate}
        to={toDate}
        onChangeFrom={setFromDate}
        onChangeTo={setToDate}
      />

      <View style={styles.filterRow}>
        {STATUS_FILTERS.map((item) => {
          const active = statusFilter === item.value;
          return (
            <TouchableOpacity
              key={item.value}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setStatusFilter(item.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={item.label}
            >
              <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.summaryCard}>
        <MaterialCommunityIcons name="clock-outline" size={24} color={Colors.secondaryContainer} />
        <View style={styles.summaryText}>
          <Text style={styles.summaryLabel}>Total heures de la période</Text>
          <Text style={styles.summaryValue}>{formatHours(totalHours)}</Text>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="Aucune heure supplémentaire"
            subtitle={
              search.trim() || statusFilter !== 'all'
                ? 'Aucun enregistrement ne correspond aux filtres.'
                : 'Aucune heure supplémentaire pour la période du 25 au 25.'
            }
          />
        }
        renderItem={({ item }) => {
          const look = statusStyles(item.status);
          return (
            <View style={styles.card}>
              <View style={styles.cardMain}>
                <View style={[styles.iconBox, look.box]}>
                  <MaterialCommunityIcons name={look.icon} size={22} color={look.color} />
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.titleRow}>
                    <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                    <View style={[styles.badge, look.badge]}>
                      <Text style={[styles.badgeText, look.text]}>
                        {OVERTIME_STATUS_LABEL[item.status]}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.date}>{formatFilterDate(item.dateKey)}</Text>
                  <Text style={styles.hours}>{formatHours(item.hours)}</Text>
                  {item.comment ? <Text style={styles.comment}>{item.comment}</Text> : null}
                </View>
              </View>
              <View style={styles.actions}>
                {item.status !== 'paid' ? (
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => {
                      setStatus(item.id, 'paid');
                      showSnackbar('Marqué payé', 'success');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Marquer payé"
                  >
                    <MaterialCommunityIcons name="cash-check" size={18} color={Colors.success} />
                    <Text style={[styles.actionText, { color: Colors.success }]}>Payé</Text>
                  </TouchableOpacity>
                ) : null}
                {item.status !== 'unpaid' ? (
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => {
                      setStatus(item.id, 'unpaid');
                      showSnackbar('Marqué non payé', 'success');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Marquer non payé"
                  >
                    <MaterialCommunityIcons name="cash-remove" size={18} color={Colors.error} />
                    <Text style={[styles.actionText, { color: Colors.error }]}>Non payé</Text>
                  </TouchableOpacity>
                ) : null}
                {item.status !== 'pending' ? (
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => {
                      setStatus(item.id, 'pending');
                      showSnackbar('Remis en attente', 'success');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Remettre en attente"
                  >
                    <MaterialCommunityIcons name="clock-outline" size={18} color={Colors.secondary} />
                    <Text style={[styles.actionText, { color: Colors.secondary }]}>En attente</Text>
                  </TouchableOpacity>
                ) : null}
                <TouchableOpacity
                  style={styles.action}
                  onPress={() => setPendingDelete(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Supprimer ${item.name}`}
                >
                  <MaterialCommunityIcons name="delete" size={18} color={Colors.error} />
                  <Text style={[styles.actionText, { color: Colors.error }]}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Supprimer l’enregistrement"
        message={pendingDelete ? `Supprimer les heures supplémentaires de ${pendingDelete.name} ?` : ''}
        confirmLabel="Supprimer"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deleteRecord(pendingDelete.id);
            showSnackbar('Enregistrement supprimé', 'success');
            setPendingDelete(null);
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerText: { flex: 1 },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  headerSub: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  searchBar: { marginTop: Spacing.md },
  list: { paddingBottom: 40 },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
  },
  filterChip: {
    flexGrow: 1,
    minWidth: '22%',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterChipText: { ...Typography.labelSmall, color: Colors.textSecondary },
  filterChipTextActive: { color: Colors.textInverse },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: Colors.secondarySurface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.secondaryContainer,
  },
  summaryText: { flex: 1 },
  summaryLabel: { ...Typography.labelSmall, color: Colors.textSecondary },
  summaryValue: { ...Typography.titleLarge, color: Colors.secondary },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.sm,
    ...Shadows.card,
  },
  cardMain: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.base },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOpen: { backgroundColor: Colors.secondarySurface },
  iconDone: { backgroundColor: Colors.successSurface },
  iconUnpaid: { backgroundColor: Colors.errorSurface },
  cardBody: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  name: { ...Typography.titleSmall, color: Colors.textPrimary, flex: 1 },
  badge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.full },
  badgeOpen: { backgroundColor: Colors.secondarySurface },
  badgeDone: { backgroundColor: Colors.successSurface },
  badgeUnpaid: { backgroundColor: Colors.errorSurface },
  badgeText: { ...Typography.labelSmall, fontWeight: '600' },
  badgeTextOpen: { color: Colors.secondary },
  badgeTextDone: { color: Colors.success },
  badgeTextUnpaid: { color: Colors.error },
  date: { ...Typography.bodySmall, color: Colors.textTertiary, marginTop: 2 },
  hours: { ...Typography.labelMedium, color: Colors.textSecondary, marginTop: 4 },
  comment: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 4 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderTopColor: Colors.divider },
  action: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  actionText: { ...Typography.labelMedium },
});
