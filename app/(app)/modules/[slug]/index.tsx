import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { CreateFab } from '@/components/layout/CreateFab';
import { BurgerButton } from '@/components/layout/BurgerMenu';
import { DateFilterField } from '@/components/forms/DateFilterField';
import { SearchBar } from '@/components/forms/SearchBar';
import { TruckCard } from '@/components/cards/TruckCard';
import { EmptyState, ErrorState, SkeletonList } from '@/components/feedback/States';
import { findOperation } from '@/navigation/operationsMenu';
import { TruckService } from '@/services/truck.service';
import {
  WeighbridgeDocumentationService,
  getWeighbridgeDocsRevision,
  subscribeWeighbridgeDocs,
} from '@/services/weighbridgeDocumentation.service';
import { useUIStore } from '@/store';
import { boundsForDate, formatFilterDate } from '@/utils/dateFilter';
import { downloadPdf } from '@/utils/pdfDownload';
import { buildWeighbridgeReport } from '@/utils/weighbridgeReportPdf';
import { labelForTruckType, type Truck } from '@/types';
import { isSamplingSlug } from '@/sampling/module';
import { isEmbarquementSlug } from '@/embarquement/module';
import { isDamageSlug } from '@/damage/module';
import { isBoatSlug } from '@/boat/module';
import { canonicalOperationSlug } from '@/utils/operationSlug';
import { SamplingList } from '@/components/sampling/SamplingList';
import { EmbarquementList } from '@/components/embarquement/EmbarquementList';
import { DamageList } from '@/components/damage/DamageList';
import { BoatList } from '@/components/boat/BoatList';
import { PresenceScreen } from '@/components/presence/PresenceScreen';
import { OvertimeScreen } from '@/components/overtime/OvertimeScreen';
import { AbsencesScreen } from '@/components/absences/AbsencesScreen';
import {
  WEIGHBRIDGE_TABS,
  allVisibleSelected,
  dossierSiteName,
  isDossierSlug,
  isLoadingSlug,
  truckTypeForOperation,
  trucksForTab,
  type FollowTab,
} from '@/weighbridge/rules';

export default function OperationModuleScreen() {
  const params = useLocalSearchParams<{ slug: string }>();
  const slug = canonicalOperationSlug(typeof params.slug === 'string' ? params.slug : params.slug?.[0]);
  if (isSamplingSlug(slug)) return <SamplingList slug={slug} />;
  if (isEmbarquementSlug(slug)) return <EmbarquementList slug={slug} />;
  if (isDamageSlug(slug)) return <DamageList slug={slug} />;
  if (isBoatSlug(slug)) return <BoatList slug={slug} />;
  if (slug === 'presence') return <PresenceScreen />;
  if (slug === 'heures-supplementaires') return <OvertimeScreen />;
  if (slug === 'gestion-absences') return <AbsencesScreen />;
  return <OperationTrucksScreen />;
}

function OperationTrucksScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug: string }>();
  const slug = canonicalOperationSlug(typeof params.slug === 'string' ? params.slug : params.slug?.[0]);
  const operation = findOperation(slug);
  const truckType = truckTypeForOperation(slug);
  const showTrucks = !!truckType;
  const hasDossier = isDossierSlug(slug);
  const isLoadingRegistration = isLoadingSlug(slug);
  const typeLabel = truckType ? labelForTruckType(truckType) : '';
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [selectedDate, setSelectedDate] = useState('');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<FollowTab>('all');
  const [generating, setGenerating] = useState(false);
  const dateBounds = boundsForDate(selectedDate);
  const revision = useSyncExternalStore(subscribeWeighbridgeDocs, getWeighbridgeDocsRevision, getWeighbridgeDocsRevision);

  useEffect(() => {
    setSelectedDate('');
    setSearch('');
    setTab('all');
  }, [slug]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['trucks', 'operation', truckType, selectedDate, search],
    queryFn: () => TruckService.getAll({ ...(dateBounds ?? {}), truckType, search: search.trim() || undefined }, 1, 1000),
    enabled: showTrucks,
  });

  const openTruck = (truck: Truck) => {
    if (slug && hasDossier) {
      router.push(`/modules/${slug}/${truck.id}` as never);
      return;
    }
    router.push(`/trucks/${truck.id}` as never);
  };

  const trucks = data?.data ?? [];
  const confirmed = (truckId: string) => hasDossier && slug ? WeighbridgeDocumentationService.isConfirmed(slug, truckId) : false;
  void revision;
  const inTransit = trucksForTab(trucks, 'in_transit', confirmed);
  const successTrucks = trucksForTab(trucks, 'success', confirmed);
  const visible = !hasDossier ? trucks : trucksForTab(trucks, tab, confirmed);
  const selectedIds = hasDossier && slug ? WeighbridgeDocumentationService.selectedIds(slug) : [];
  const visibleSuccessIds = successTrucks.map((truck) => truck.id);
  const allSelected = allVisibleSelected(visibleSuccessIds, selectedIds);

  const toggleVisibleSelection = () => {
    if (!slug) return;
    if (allSelected) WeighbridgeDocumentationService.deselect(slug, visibleSuccessIds);
    else WeighbridgeDocumentationService.select(slug, visibleSuccessIds);
  };

  const generatePdf = async () => {
    if (!slug || !hasDossier) return;
    const ids = WeighbridgeDocumentationService.selectedIds(slug);
    if (ids.length === 0) {
      showSnackbar('Sélectionnez au moins un camion', 'error');
      return;
    }
    setGenerating(true);
    try {
      const known = new Map(trucks.map((truck) => [truck.id, truck]));
      const entries = [];
      for (const id of ids) {
        const truck = known.get(id) ?? await TruckService.getById(id);
        const dossier = WeighbridgeDocumentationService.get(slug, id);
        entries.push({ truck, grids: dossier.photoGrids });
      }
      const stampedAt = new Date().toISOString();
      const indexNumber = WeighbridgeDocumentationService.allocateIndex(slug);
      const bytes = await buildWeighbridgeReport({
        weighbridgeLabel: operation?.label ?? slug,
        siteLine: `${dossierSiteName(slug).replace(/^./, (letter) => letter.toUpperCase())} : ${operation?.label ?? slug}`,
        trucks: entries,
        stampedAt,
        indexNumber,
      });
      const name = `Dossiers-${(operation?.label ?? slug).replace(/\s+/g, '-')}-${format(new Date(), 'yyyy-MM-dd-HHmm')}.pdf`;
      WeighbridgeDocumentationService.addPdf(slug, 'generated', { name, bytes, indexNumber, uploadedAt: stampedAt });
      downloadPdf(name, bytes);
      showSnackbar('PDF généré et téléchargé', 'success');
    } catch {
      showSnackbar('Impossible de générer le PDF', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const emptySubtitle = () => {
    if (search.trim()) return `Aucun camion trouvé pour « ${search.trim()} ».`;
    const dateLabel = dateBounds ? formatFilterDate(selectedDate) : '';
    if (!hasDossier) {
      return dateBounds ? `Aucun camion ${typeLabel} enregistré le ${dateLabel}.` : `Aucun camion ${typeLabel} enregistré.`;
    }
    if (tab === 'success') return `Aucun dossier confirmé${dateLabel ? ` le ${dateLabel}` : ''}.`;
    if (tab === 'in_transit') return `Aucun camion en transit${dateLabel ? ` le ${dateLabel}` : ''}.`;
    return dateBounds ? `Aucun camion ${typeLabel} enregistré le ${dateLabel}.` : `Aucun camion ${typeLabel} enregistré.`;
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <BurgerButton />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{operation?.label ?? 'Opération'}</Text>
            <Text style={styles.headerSub}>
              {showTrucks
                ? `${data?.meta.total ?? '—'} camion${(data?.meta.total ?? 0) !== 1 ? 's' : ''} ${typeLabel}${dateBounds ? ` · ${formatFilterDate(selectedDate)}` : ''}`
                : operation?.description ?? 'Module introuvable'}
            </Text>
          </View>
        </View>
        {showTrucks ? (
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher un camion, plaque, opérateur…"
            accessibilityLabel="Rechercher un camion"
            style={styles.searchBar}
          />
        ) : null}
      </LinearGradient>

      {showTrucks ? (
        <>
          <DateFilterField value={selectedDate} onChange={setSelectedDate} />
          {hasDossier && slug ? (
            <View style={styles.tools}>
              <View style={styles.tabs}>
                {WEIGHBRIDGE_TABS.map((item) => {
                  const count = item.id === 'all' ? trucks.length : item.id === 'success' ? successTrucks.length : inTransit.length;
                  const active = tab === item.id;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.tab, active && styles.tabActive]}
                      onPress={() => setTab(item.id)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={item.label}
                    >
                      <Text style={[styles.tabText, active && styles.tabTextActive]}>{item.label}</Text>
                      <Text style={[styles.tabCount, active && styles.tabTextActive]}>{count}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              {tab === 'success' ? (
                <View style={styles.successBar}>
                  <TouchableOpacity
                    style={styles.selectAll}
                    onPress={toggleVisibleSelection}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: allSelected }}
                    accessibilityLabel="Tout sélectionner"
                  >
                    <MaterialCommunityIcons
                      name={allSelected ? 'checkbox-marked' : 'checkbox-blank-outline'}
                      size={22}
                      color={Colors.primary}
                    />
                    <Text style={styles.selectAllText}>Tout sélectionner</Text>
                  </TouchableOpacity>
                  <Text style={styles.counter}>
                    {selectedIds.length} camion{selectedIds.length > 1 ? 's' : ''} sélectionné{selectedIds.length > 1 ? 's' : ''}
                  </Text>
                  <TouchableOpacity
                    style={[styles.generateBtn, (selectedIds.length === 0 || generating) && styles.generateBtnDisabled]}
                    onPress={() => { void generatePdf(); }}
                    disabled={selectedIds.length === 0 || generating}
                    accessibilityRole="button"
                    accessibilityLabel="GÉNÉRER ET TÉLÉCHARGER LE PDF"
                  >
                    <MaterialCommunityIcons name="file-download-outline" size={18} color={Colors.textInverse} />
                    <Text style={styles.generateText}>{generating ? 'Génération…' : 'GÉNÉRER ET TÉLÉCHARGER LE PDF'}</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
              <TouchableOpacity
                style={styles.docsBtn}
                onPress={() => router.push(`/modules/${slug}/documents` as never)}
                accessibilityRole="button"
                accessibilityLabel="Espace documentaire"
              >
                <MaterialCommunityIcons name="file-document-outline" size={18} color={Colors.primary} />
                <Text style={styles.docsText}>Espace documentaire</Text>
              </TouchableOpacity>
            </View>
          ) : null}
          {isLoading ? (
            <View style={styles.listContent}>
              <SkeletonList count={4} />
            </View>
          ) : isError ? (
            <ErrorState message="Impossible de charger les camions" onRetry={refetch} />
          ) : (
            <FlatList
              data={visible}
              keyExtractor={(truck) => truck.id}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => {
                const checked = selectedIds.includes(item.id);
                return (
                  <View style={styles.truckRow}>
                    {hasDossier && tab === 'success' ? (
                      <TouchableOpacity
                        onPress={() => slug && WeighbridgeDocumentationService.toggleSelected(slug, item.id)}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked }}
                        accessibilityLabel={`Sélectionner ${item.name || item.truckNumber}`}
                        style={styles.check}
                      >
                        <MaterialCommunityIcons
                          name={checked ? 'checkbox-marked' : 'checkbox-blank-outline'}
                          size={22}
                          color={Colors.primary}
                        />
                      </TouchableOpacity>
                    ) : null}
                    <View style={styles.truckCard}>
                      {hasDossier ? (
                        <Text style={[styles.follow, confirmed(item.id) ? styles.followSuccess : styles.followTransit]}>
                          {confirmed(item.id) ? 'SUCCESS' : 'IN TRANSIT'}
                        </Text>
                      ) : null}
                      <TruckCard truck={item} onPress={openTruck} />
                    </View>
                  </View>
                );
              }}
              ListEmptyComponent={<EmptyState title="Aucun camion" subtitle={emptySubtitle()} />}
            />
          )}
          {isLoadingRegistration && slug ? (
            <CreateFab
              label="Enregistrer"
              onPress={() => router.push(`/modules/${slug}/register` as never)}
            />
          ) : null}
        </>
      ) : (
        <View style={styles.body}>
          <View style={styles.card}>
            <View style={styles.iconWrap}>
              <MaterialCommunityIcons
                name={operation?.icon ?? 'folder-outline'}
                size={32}
                color={Colors.primary}
              />
            </View>
            <Text style={styles.cardTitle}>{operation?.label ?? 'Module'}</Text>
            <Text style={styles.cardBody}>
              {operation
                ? 'Les enregistrements de cette opération s’affichent ici.'
                : 'Cette entrée de menu n’existe pas.'}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  searchBar: { marginTop: Spacing.md },
  headerText: { flex: 1 },
  headerTitle: { ...Typography.headlineSmall, color: Colors.textInverse },
  headerSub: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  tools: { paddingHorizontal: Spacing.base, gap: Spacing.sm },
  tabs: { flexDirection: 'row', gap: Spacing.xs },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { ...Typography.labelSmall, color: Colors.textSecondary },
  tabCount: { ...Typography.labelSmall, color: Colors.textTertiary },
  tabTextActive: { color: Colors.textInverse },
  successBar: { gap: Spacing.sm },
  selectAll: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  selectAllText: { ...Typography.labelLarge, color: Colors.textPrimary },
  counter: { ...Typography.bodySmall, color: Colors.textSecondary },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingVertical: Spacing.sm,
  },
  generateBtnDisabled: { opacity: 0.45 },
  generateText: { ...Typography.labelMedium, color: Colors.textInverse },
  docsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
  },
  docsText: { ...Typography.labelLarge, color: Colors.primary },
  listContent: { paddingHorizontal: Spacing.base, paddingTop: Spacing.base, paddingBottom: 100 },
  truckRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  check: { width: 36, alignItems: 'center' },
  truckCard: { flex: 1 },
  follow: { ...Typography.labelSmall, marginBottom: 4, marginLeft: 4 },
  followTransit: { color: Colors.info },
  followSuccess: { color: Colors.success },
  body: { flex: 1, padding: Spacing.base },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    padding: Spacing.xl,
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { ...Typography.titleMedium, color: Colors.textPrimary },
  cardBody: { ...Typography.bodyMedium, color: Colors.textSecondary },
});
