import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { BurgerButton } from '@/components/layout/BurgerMenu';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState } from '@/components/feedback/States';
import { DateRangeFilterField } from '@/components/forms/DateRangeFilterField';
import { SearchBar } from '@/components/forms/SearchBar';
import { FormInput, AppButton } from '@/components/forms/FormInput';
import {
  ABSENCE_STATUS_LABEL,
  LEAVE_TYPE_LABEL,
  useAbsenceStore,
  type AbsenceRequest,
  type AbsenceStatus,
} from '@/store/absenceStore';
import { useUIStore } from '@/store';
import { formatFilterDate } from '@/utils/dateFilter';
import { getPayrollPeriod, isDateKeyInRange } from '@/utils/payrollPeriod';

type StatusFilter = AbsenceStatus | 'all';

const STATUS_FILTERS: { label: string; value: StatusFilter }[] = [
  { label: 'Tous', value: 'all' },
  { label: 'En attente', value: 'pending' },
  { label: 'Favorable', value: 'favorable' },
  { label: 'Approuvé', value: 'approved' },
  { label: 'Refusé', value: 'refused' },
];

function leaveLabel(item: AbsenceRequest) {
  return item.leaveType === 'other' && item.leaveTypeOther
    ? item.leaveTypeOther
    : LEAVE_TYPE_LABEL[item.leaveType];
}

export function AbsencesScreen() {
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const records = useAbsenceStore((s) => s.records);
  const setTeamOpinion = useAbsenceStore((s) => s.setTeamOpinion);
  const setHrDecision = useAbsenceStore((s) => s.setHrDecision);
  const deleteRecord = useAbsenceStore((s) => s.deleteRecord);

  const initialPeriod = getPayrollPeriod();
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState(initialPeriod.from);
  const [toDate, setToDate] = useState(initialPeriod.to);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [pendingDelete, setPendingDelete] = useState<AbsenceRequest | null>(null);
  const [refuseTarget, setRefuseTarget] = useState<AbsenceRequest | null>(null);
  const [refuseMotif, setRefuseMotif] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((item) => {
      if (!isDateKeyInRange(item.startDate, fromDate, toDate) && !isDateKeyInRange(item.endDate, fromDate, toDate)) {
        return false;
      }
      if (statusFilter === 'refused' && item.status !== 'refused' && item.status !== 'unfavorable') return false;
      if (statusFilter !== 'all' && statusFilter !== 'refused' && item.status !== statusFilter) return false;
      if (q) {
        const haystack = `${item.fullName} ${item.employeeId} ${leaveLabel(item)} ${item.team}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [records, search, fromDate, toDate, statusFilter]);

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <BurgerButton />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>GESTION DES ABSENCES</Text>
            <Text style={styles.headerSub}>
              {filtered.length} demande{filtered.length > 1 ? 's' : ''} de congé
            </Text>
          </View>
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un nom, matricule, congé…"
          accessibilityLabel="Rechercher une demande d’absence"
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
              <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{item.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="Aucune demande"
            subtitle="Les demandes de congé soumises depuis le bouton Gestion des absences s’affichent ici."
          />
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardMain}>
              <View style={styles.iconBox}>
                <MaterialCommunityIcons name="calendar-remove-outline" size={22} color={Colors.secondary} />
              </View>
              <View style={styles.cardBody}>
                <View style={styles.titleRow}>
                  <Text style={styles.name} numberOfLines={1}>{item.fullName}</Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{ABSENCE_STATUS_LABEL[item.status]}</Text>
                  </View>
                </View>
                <Text style={styles.meta}>{leaveLabel(item)} · {item.totalDays} jour{item.totalDays > 1 ? 's' : ''}</Text>
                <Text style={styles.meta}>
                  {formatFilterDate(item.startDate)} → {formatFilterDate(item.endDate)} · Reprise {formatFilterDate(item.returnDate)}
                </Text>
                <Text style={styles.meta}>Remplaçant : {item.replacementName}</Text>
                {item.hrMotif ? <Text style={styles.motif}>Motif : {item.hrMotif}</Text> : null}
              </View>
            </View>
            <View style={styles.actions}>
              {item.status === 'pending' ? (
                <>
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => {
                      setTeamOpinion(item.id, 'favorable');
                      showSnackbar('Avis favorable enregistré', 'success');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Avis favorable"
                  >
                    <Text style={[styles.actionText, { color: Colors.success }]}>Avis favorable</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => {
                      setTeamOpinion(item.id, 'unfavorable');
                      showSnackbar('Avis défavorable enregistré', 'info');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Avis défavorable"
                  >
                    <Text style={[styles.actionText, { color: Colors.error }]}>Avis défavorable</Text>
                  </TouchableOpacity>
                </>
              ) : null}
              {item.status === 'favorable' ? (
                <>
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => {
                      setHrDecision(item.id, 'approved');
                      showSnackbar('Demande approuvée', 'success');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Approuver"
                  >
                    <Text style={[styles.actionText, { color: Colors.success }]}>Approuver</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => {
                      setRefuseTarget(item);
                      setRefuseMotif('');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Refuser"
                  >
                    <Text style={[styles.actionText, { color: Colors.error }]}>Refuser</Text>
                  </TouchableOpacity>
                </>
              ) : null}
              <TouchableOpacity
                style={styles.action}
                onPress={() => setPendingDelete(item)}
                accessibilityRole="button"
                accessibilityLabel={`Supprimer ${item.fullName}`}
              >
                <Text style={[styles.actionText, { color: Colors.error }]}>Supprimer</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Supprimer la demande"
        message={pendingDelete ? `Supprimer la demande de ${pendingDelete.fullName} ?` : ''}
        confirmLabel="Supprimer"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deleteRecord(pendingDelete.id);
            showSnackbar('Demande supprimée', 'success');
            setPendingDelete(null);
          }
        }}
      />

      <Modal visible={refuseTarget !== null} transparent animationType="fade" onRequestClose={() => setRefuseTarget(null)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setRefuseTarget(null)} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Refuser la demande</Text>
            <FormInput
              label="Motif"
              value={refuseMotif}
              onChangeText={setRefuseMotif}
              placeholder="Motif du refus"
              multiline
            />
            <AppButton
              label="Confirmer le refus"
              onPress={() => {
                if (!refuseTarget) return;
                setHrDecision(refuseTarget.id, 'refused', refuseMotif.trim());
                showSnackbar('Demande refusée', 'success');
                setRefuseTarget(null);
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerText: { flex: 1 },
  headerTitle: { ...Typography.headlineSmall, color: Colors.textInverse },
  headerSub: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  searchBar: { marginTop: Spacing.md },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
  },
  filterChip: {
    flexGrow: 1,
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
  list: { paddingBottom: 40 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.sm,
    ...Shadows.card,
  },
  cardMain: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, padding: Spacing.base },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.secondarySurface,
  },
  cardBody: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  name: { ...Typography.titleSmall, color: Colors.textPrimary, flex: 1 },
  badge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: Colors.secondarySurface },
  badgeText: { ...Typography.labelSmall, color: Colors.secondary, fontWeight: '600' },
  meta: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  motif: { ...Typography.bodySmall, color: Colors.error, marginTop: 4 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderTopColor: Colors.divider },
  action: { flexGrow: 1, alignItems: 'center', paddingVertical: Spacing.sm, paddingHorizontal: Spacing.xs },
  actionText: { ...Typography.labelMedium },
  modalBackdrop: { flex: 1, justifyContent: 'center', padding: Spacing.base, backgroundColor: 'rgba(13,13,43,0.45)' },
  modalCard: { backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.base, ...Shadows.xl },
  modalTitle: { ...Typography.titleMedium, color: Colors.textPrimary, marginBottom: Spacing.sm },
});
