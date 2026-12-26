import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { BurgerButton } from '@/components/layout/BurgerMenu';
import { CreateFab } from '@/components/layout/CreateFab';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState, ErrorState } from '@/components/feedback/States';
import { SearchBar } from '@/components/forms/SearchBar';
import { findOperation } from '@/navigation/operationsMenu';
import { BoatService } from '@/services/boat.service';
import { BOAT_STATUS_OPTIONS, labelForBoatStatus } from '@/boat/module';
import { useUIStore } from '@/store';
import type { BoatRecord, BoatSlug, BoatStatus } from '@/types/boat.types';

type StatusFilter = BoatStatus | 'all';

const STATUS_FILTERS: { label: string; value: StatusFilter }[] = [
  { label: 'Tous', value: 'all' },
  ...BOAT_STATUS_OPTIONS.map((option) => ({ label: option.label, value: option.value })),
];

function formatRegisteredAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function BoatList({ slug }: { slug: BoatSlug }) {
  const router = useRouter();
  const operation = findOperation(slug);
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [pendingDelete, setPendingDelete] = useState<BoatRecord | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['boats', slug],
    queryFn: () => BoatService.list(slug),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => BoatService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boats', slug] });
      showSnackbar('Dossier bateau supprimé', 'success');
      setPendingDelete(null);
    },
    onError: () => showSnackbar('Impossible de supprimer le dossier bateau', 'error'),
  });

  const allRecords = data ?? [];

  const records = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRecords.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (q) {
        const haystack = [
          item.bp,
          item.status,
          labelForBoatStatus(item.status),
          item.comment ?? '',
          formatRegisteredAt(item.registeredAt),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allRecords, search, statusFilter]);

  const hasFilters = Boolean(search.trim() || statusFilter !== 'all');

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <BurgerButton />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{operation?.label ?? 'BOAT'}</Text>
            <Text style={styles.headerSub}>
              {records.length} dossier{records.length > 1 ? 's' : ''}
            </Text>
          </View>
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un BP, type, commentaire…"
          accessibilityLabel="Rechercher un dossier bateau"
          style={styles.searchBar}
        />
      </LinearGradient>

      <View style={styles.filtersRow}>
        <FlatList
          horizontal
          data={STATUS_FILTERS}
          keyExtractor={(item) => item.value}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
          renderItem={({ item }) => {
            const active = statusFilter === item.value;
            return (
              <TouchableOpacity
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setStatusFilter(item.value)}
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
        <ErrorState message="Impossible de charger les dossiers bateaux" onRetry={refetch} />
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
                title="Aucun dossier bateau"
                subtitle={hasFilters ? 'Aucun résultat pour les filtres sélectionnés.' : 'Enregistrez le premier dossier bateau.'}
              />
            )
          }
          renderItem={({ item }) => {
            const statusLabel = labelForBoatStatus(item.status);
            const isValidated = item.status === 'validated';
            return (
              <View style={styles.card}>
                <TouchableOpacity
                  style={styles.cardMain}
                  onPress={() => router.push(`/modules/${slug}/boat/${item.id}` as never)}
                  accessibilityRole="button"
                  accessibilityLabel={`Bateau ${item.bp}`}
                >
                  <View style={[styles.iconBox, isValidated ? styles.iconValidated : styles.iconProcess]}>
                    <MaterialCommunityIcons
                      name={isValidated ? 'check-circle-outline' : 'progress-clock'}
                      size={24}
                      color={isValidated ? Colors.success : Colors.info}
                    />
                  </View>
                  <View style={styles.cardText}>
                    <View style={styles.titleRow}>
                      <Text style={styles.title}>{item.bp}</Text>
                      <View style={[styles.badge, isValidated ? styles.badgeValidated : styles.badgeProcess]}>
                        <Text style={[styles.badgeText, isValidated ? styles.badgeTextValidated : styles.badgeTextProcess]}>
                          {statusLabel}
                        </Text>
                      </View>
                    </View>
                    {item.comment ? (
                      <Text style={styles.meta} numberOfLines={2}>{item.comment}</Text>
                    ) : null}
                    <Text style={styles.meta}>{formatRegisteredAt(item.registeredAt)}</Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => router.push(`/modules/${slug}/boat/${item.id}/edit` as never)}
                    accessibilityRole="button"
                    accessibilityLabel={`Modifier ${item.bp}`}
                  >
                    <MaterialCommunityIcons name="pencil" size={18} color={Colors.primary} />
                    <Text style={styles.actionText}>Modifier</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => setPendingDelete(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Supprimer ${item.bp}`}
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
        title="Supprimer le dossier bateau"
        message={pendingDelete ? `Supprimer ${pendingDelete.bp} ? Cette action est définitive.` : ''}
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
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconValidated: { backgroundColor: `${Colors.success}1A` },
  iconProcess: { backgroundColor: `${Colors.info}1A` },
  cardText: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  title: { ...Typography.titleSmall, color: Colors.textPrimary, flex: 1 },
  badge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.full },
  badgeValidated: { backgroundColor: `${Colors.success}1A` },
  badgeProcess: { backgroundColor: `${Colors.info}1A` },
  badgeText: { ...Typography.labelSmall, fontWeight: '600' },
  badgeTextValidated: { color: Colors.success },
  badgeTextProcess: { color: Colors.info },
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
