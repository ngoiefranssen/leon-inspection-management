import React, { useMemo, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { BurgerButton } from '@/components/layout/BurgerMenu';
import { CreateFab } from '@/components/layout/CreateFab';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState, ErrorState } from '@/components/feedback/States';
import { DateFilterField } from '@/components/forms/DateFilterField';
import { SearchBar } from '@/components/forms/SearchBar';
import { findOperation } from '@/navigation/operationsMenu';
import { EmbarquementService } from '@/services/embarquement.service';
import { labelForShift, SHIFT_OPTIONS } from '@/embarquement/module';
import { useUIStore } from '@/store';
import { boundsForDate, formatFilterDate } from '@/utils/dateFilter';
import type { EmbarquementRecord, EmbarquementSlug, WorkShift } from '@/types/embarquement.types';

type ShiftFilter = WorkShift | 'all';

const SHIFT_FILTERS: { label: string; value: ShiftFilter }[] = [
  { label: 'Tous', value: 'all' },
  ...SHIFT_OPTIONS.map((option) => ({ label: option.label, value: option.value })),
];

function formatRegisteredAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function EmbarquementList({ slug }: { slug: EmbarquementSlug }) {
  const router = useRouter();
  const operation = findOperation(slug);
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [pendingDelete, setPendingDelete] = useState<EmbarquementRecord | null>(null);
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [shiftFilter, setShiftFilter] = useState<ShiftFilter>('all');

  const dateBounds = boundsForDate(selectedDate);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['embarquements', slug],
    queryFn: () => EmbarquementService.list(slug),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => EmbarquementService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['embarquements', slug] });
      showSnackbar('Embarquement supprimé', 'success');
      setPendingDelete(null);
    },
    onError: () => showSnackbar('Impossible de supprimer l\'embarquement', 'error'),
  });

  const allRecords = data ?? [];
  const records = useMemo(() => {
    const q = search.trim().toLowerCase();
    const from = dateBounds ? new Date(dateBounds.dateFrom).getTime() : Number.NEGATIVE_INFINITY;
    const to = dateBounds ? new Date(dateBounds.dateTo).getTime() : Number.POSITIVE_INFINITY;
    return allRecords.filter((item) => {
      if (shiftFilter !== 'all' && item.shift !== shiftFilter) return false;
      if (dateBounds) {
        const registered = new Date(item.registeredAt).getTime();
        if (registered < from || registered > to) return false;
      }
      if (q) {
        const haystack = [item.truckNumber, item.shift, labelForShift(item.shift), item.comment ?? '']
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allRecords, dateBounds, search, shiftFilter]);

  const hasFilters = Boolean(search.trim() || dateBounds || shiftFilter !== 'all');

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <BurgerButton />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{operation?.label ?? 'EMBARQUEMENT'}</Text>
            <Text style={styles.headerSub}>
              {records.length} embarquement{records.length > 1 ? 's' : ''}
              {dateBounds ? ` · ${formatFilterDate(selectedDate)}` : ''}
            </Text>
          </View>
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un truck, shift…"
          accessibilityLabel="Rechercher un embarquement"
          style={styles.searchBar}
        />
      </LinearGradient>

      <DateFilterField value={selectedDate} onChange={setSelectedDate} />

      <View style={styles.filtersRow}>
        <FlatList
          horizontal
          data={SHIFT_FILTERS}
          keyExtractor={(item) => item.value}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
          renderItem={({ item }) => {
            const active = shiftFilter === item.value;
            return (
              <TouchableOpacity
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setShiftFilter(item.value)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Filtrer par ${item.label}`}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.label}</Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {isError ? (
        <ErrorState message="Impossible de charger les embarquements" onRetry={refetch} />
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshing={isLoading}
          onRefresh={refetch}
          ListEmptyComponent={
            isLoading ? undefined : (
              <EmptyState
                title="Aucun embarquement"
                subtitle={hasFilters ? 'Aucun résultat pour les filtres sélectionnés.' : 'Enregistrez le premier embarquement.'}
              />
            )
          }
          renderItem={({ item }) => {
            const photo = item.photoGrids.find((grid) => grid.photo?.uri)?.photo;
            const shiftLabel = labelForShift(item.shift);
            return (
              <View style={styles.card}>
                <TouchableOpacity
                  style={styles.cardMain}
                  onPress={() => router.push(`/modules/${slug}/embarquement/${item.id}` as never)}
                  accessibilityRole="button"
                  accessibilityLabel={`Embarquement ${item.truckNumber}`}
                >
                  {photo?.uri ? (
                    <Image source={{ uri: photo.uri }} style={styles.thumb} />
                  ) : (
                    <View style={styles.thumb}>
                      <MaterialCommunityIcons name="ferry" size={24} color={Colors.primary} />
                    </View>
                  )}
                  <View style={styles.cardText}>
                    <Text style={styles.title}>{item.truckNumber}</Text>
                    <Text style={styles.meta}>
                      {shiftLabel} · {item.photoGrids.length} grille{item.photoGrids.length > 1 ? 's' : ''}
                    </Text>
                    <Text style={styles.meta}>{formatRegisteredAt(item.registeredAt)}</Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => router.push(`/modules/${slug}/embarquement/${item.id}/edit` as never)}
                    accessibilityRole="button"
                    accessibilityLabel={`Modifier ${item.truckNumber}`}
                  >
                    <MaterialCommunityIcons name="pencil" size={18} color={Colors.primary} />
                    <Text style={styles.actionText}>Modifier</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => setPendingDelete(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Supprimer ${item.truckNumber}`}
                  >
                    <MaterialCommunityIcons name="delete" size={18} color={Colors.error} />
                    <Text style={[styles.actionText, { color: Colors.error }]}>Supprimer</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}

      <CreateFab
        label="Enregistrer"
        onPress={() => router.push(`/modules/${slug}/register` as never)}
      />

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Supprimer l'embarquement"
        message={pendingDelete ? `Supprimer ${pendingDelete.truckNumber} ? Cette action est définitive.` : ''}
        confirmLabel={deleteMutation.isPending ? 'Suppression…' : 'Supprimer'}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete.id)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  searchBar: { marginTop: Spacing.md },
  filtersRow: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  filtersContent: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, gap: Spacing.xs },
  chip: { paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: Colors.surfaceVariant, borderWidth: 1, borderColor: Colors.outlineVariant },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  chipTextActive: { color: Colors.textInverse },
  headerText: { flex: 1 },
  headerTitle: { ...Typography.headlineSmall, color: Colors.textInverse },
  headerSub: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  list: { paddingHorizontal: Spacing.base, paddingTop: Spacing.base, paddingBottom: 100 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  cardMain: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.base },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: { flex: 1 },
  title: { ...Typography.titleSmall, color: Colors.textPrimary },
  meta: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  actions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: Colors.divider },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
  },
  actionText: { ...Typography.labelMedium, color: Colors.primary },
});
