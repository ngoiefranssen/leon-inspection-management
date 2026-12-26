import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Colors, Typography, Spacing, Radius } from '@/theme';
import { BurgerButton } from '@/components/layout/BurgerMenu';
import { CreateFab } from '@/components/layout/CreateFab';
import { WeighbridgeCard } from '@/components/cards/WeighbridgeCard';
import { SkeletonList, EmptyState, ErrorState } from '@/components/feedback/States';
import { SearchBar } from '@/components/forms/SearchBar';
import { WeighbridgeService } from '@/services/weighbridge.service';
import type { WeighbridgeStatus } from '@/types';

const STATUS_FILTERS: { label: string; value: WeighbridgeStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Completed', value: 'completed' },
  { label: 'Voided', value: 'voided' },
];

export default function WeighbridgeScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<WeighbridgeStatus | 'all'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['weighbridge', search, statusFilter],
    queryFn: () => WeighbridgeService.getAll({
      search: search || undefined,
      status: statusFilter === 'all' ? undefined : statusFilter,
    }),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <BurgerButton />
          <View style={styles.headerIdentity}>
            <Text style={styles.headerTitle}>Weighbridge</Text>
            <Text style={styles.headerSub}>{data?.meta.total ?? '—'} records</Text>
          </View>
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un camion, référence…"
          accessibilityLabel="Rechercher une pesée"
        />
      </LinearGradient>

      <View style={styles.filtersRow}>
        <FlatList
          horizontal
          data={STATUS_FILTERS}
          keyExtractor={(f) => f.value}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chip, statusFilter === item.value && styles.chipActive]}
              onPress={() => setStatusFilter(item.value)}
            >
              <Text style={[styles.chipText, statusFilter === item.value && styles.chipTextActive]}>{item.label}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {isLoading ? (
        <View style={styles.listContent}><SkeletonList count={4} /></View>
      ) : isError ? (
        <ErrorState message={(error as Error)?.message} onRetry={refetch} />
      ) : (
        <FlatList
          data={data?.data ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <WeighbridgeCard entry={item} onPress={(e) => router.push(`/(app)/weighbridge/${e.id}` as any)} />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
          ListEmptyComponent={<EmptyState title="No records found" />}
        />
      )}

      <CreateFab label="Enregistrer" onPress={() => router.push('/(app)/weighbridge/create')} />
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
