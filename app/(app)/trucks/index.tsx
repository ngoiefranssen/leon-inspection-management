import React, { useState, useCallback, useSyncExternalStore } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { BurgerButton } from '@/components/layout/BurgerMenu';
import { TruckCard } from '@/components/cards/TruckCard';
import { SkeletonList, EmptyState, ErrorState } from '@/components/feedback/States';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { DateFilterField } from '@/components/forms/DateFilterField';
import { SearchBar } from '@/components/forms/SearchBar';
import { CreateFab } from '@/components/layout/CreateFab';
import { TruckService } from '@/services/truck.service';
import {
  WeighbridgeDocumentationService,
  getWeighbridgeDocsRevision,
  subscribeWeighbridgeDocs,
} from '@/services/weighbridgeDocumentation.service';
import { useUIStore } from '@/store';
import type { Truck, TruckType } from '@/types';
import { boundsForDate, formatFilterDate, todayInputValue } from '@/utils/dateFilter';
import { weighbridgeSlugForTruckType } from '@/weighbridge/rules';

type TruckListFilter = TruckType | 'in_transit' | 'success';

const TRUCK_FILTERS: { label: string; value: TruckListFilter }[] = [
  { label: 'Bulk', value: 'bulk' },
  { label: 'MNN', value: 'mnn' },
  { label: 'Packaging', value: 'packaging' },
  { label: 'In Transit', value: 'in_transit' },
  { label: 'SUCCESS', value: 'success' },
];

export default function TrucksScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayInputValue);
  const [listFilter, setListFilter] = useState<TruckListFilter | null>(null);
  const revision = useSyncExternalStore(subscribeWeighbridgeDocs, getWeighbridgeDocsRevision, getWeighbridgeDocsRevision);
  const [refreshing, setRefreshing] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Truck | null>(null);

  const dateBounds = boundsForDate(selectedDate);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['trucks', search, listFilter, selectedDate],
    queryFn: () => TruckService.getAll({
      search: search || undefined,
      status: listFilter === 'in_transit' ? 'in_transit' : undefined,
      truckType: listFilter === 'bulk' || listFilter === 'mnn' || listFilter === 'packaging' ? listFilter : undefined,
      ...(dateBounds ?? {}),
    }),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const deleteMutation = useMutation({
    mutationFn: (truckId: string) => TruckService.delete(truckId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trucks'] });
      showSnackbar('Truck deleted successfully', 'success');
      setPendingDelete(null);
    },
    onError: () => showSnackbar('Failed to delete truck', 'error'),
  });

  const handleTruckPress = (truck: Truck) => {
    router.push(`/trucks/${truck.id}` as any);
  };

  const trucks = (data?.data ?? []).filter((truck) => {
    if (listFilter !== 'success') return true;
    const slug = weighbridgeSlugForTruckType(truck.truckType);
    return !!slug && WeighbridgeDocumentationService.isConfirmed(slug, truck.id);
  });
  void revision;
  const total = listFilter === 'success' ? trucks.length : data?.meta.total;

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <BurgerButton />
          <View style={styles.headerIdentity}>
            <Text style={styles.headerTitle}>Trucks</Text>
            <Text style={styles.headerSub}>
              {total ?? '—'} truck{(total ?? 0) !== 1 ? 's' : ''}{dateBounds ? ` · ${formatFilterDate(selectedDate)}` : ''}
            </Text>
          </View>
        </View>
        {/* Search */}
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un camion, opérateur…"
          accessibilityLabel="Search trucks"
        />
      </LinearGradient>

      <DateFilterField value={selectedDate} onChange={setSelectedDate} />

      <View style={styles.filtersRow}>
        <FlatList
          horizontal
          data={TRUCK_FILTERS}
          keyExtractor={(item) => item.value}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chip, listFilter === item.value && styles.chipActive]}
              onPress={() => setListFilter((current) => (current === item.value ? null : item.value))}
              accessibilityRole="button"
              accessibilityLabel={`Filter by ${item.label}`}
            >
              <Text style={[styles.chipText, listFilter === item.value && styles.chipTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* List */}
      {isLoading ? (
        <View style={styles.listContent}>
          <SkeletonList count={4} />
        </View>
      ) : isError ? (
        <ErrorState message={(error as Error)?.message} onRetry={refetch} />
      ) : (
        <FlatList
          data={trucks}
          keyExtractor={(t) => t.id}
          renderItem={({ item }) => (
            <TruckCard
              truck={item}
              onPress={handleTruckPress}
              onEdit={(truck) => router.push(`/trucks/${truck.id}/edit` as any)}
              onDelete={setPendingDelete}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
          ListEmptyComponent={
            <EmptyState
              title="No trucks found"
              subtitle={
                dateBounds && !search && listFilter !== 'success'
                  ? `No ${listFilter === 'bulk' || listFilter === 'mnn' || listFilter === 'packaging' ? `${TRUCK_FILTERS.find((item) => item.value === listFilter)?.label ?? ''} ` : ''}trucks registered on ${formatFilterDate(selectedDate)}.`
                  : listFilter === 'success'
                    ? 'No confirmed SUCCESS trucks for this date.'
                    : search
                    ? 'Try a different search or filter'
                    : 'Register your first truck to get started'
              }
            />
          }
        />
      )}

      <CreateFab label="Créer un truck" onPress={() => router.push('/trucks/create')} />

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Delete Truck"
        message={pendingDelete ? `Delete ${pendingDelete.name || pendingDelete.truckNumber}? This cannot be undone.` : ''}
        confirmLabel={deleteMutation.isPending ? 'Deleting…' : 'Delete'}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete.id)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm, marginBottom: Spacing.md },
  headerTitle: { ...Typography.headlineSmall, color: Colors.textInverse },
  headerIdentity: { flex: 1 },
  headerSub: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.7)' },
  filtersRow: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  filtersContent: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, gap: Spacing.xs },
  chip: { paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: Colors.surfaceVariant, borderWidth: 1, borderColor: Colors.outlineVariant },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  chipTextActive: { color: Colors.textInverse },
  listContent: { paddingHorizontal: Spacing.base, paddingTop: Spacing.base, paddingBottom: 100 },
});
