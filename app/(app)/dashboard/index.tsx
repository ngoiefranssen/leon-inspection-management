import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { StatCard } from '@/components/cards/StatCard';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { SkeletonCard } from '@/components/feedback/States';
import { BurgerButton } from '@/components/layout/BurgerMenu';
import { SearchBar } from '@/components/forms/SearchBar';
import { DashboardSpeedDial } from '@/components/dashboard/DashboardSpeedDial';
import { PresenceScanModal } from '@/components/presence/PresenceScanModal';
import { OvertimeFormModal } from '@/components/overtime/OvertimeFormModal';
import { DashboardService } from '@/services/organization.service';
import { useAuthStore, useNotificationStore } from '@/store';
import { CHECKOUT_HOUR, getTodayPresenceStatus, usePresenceStore } from '@/store/presenceStore';
import type { QuickAction, ActivityItem } from '@/types';
import { formatDistanceToNow } from 'date-fns';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const presenceRecords = usePresenceStore((s) => s.records);
  const [refreshing, setRefreshing] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const [now, setNow] = React.useState(() => new Date());
  const [presenceScanOpen, setPresenceScanOpen] = React.useState(false);
  const [overtimeFormOpen, setOvertimeFormOpen] = React.useState(false);

  React.useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const presenceStatus = getTodayPresenceStatus(presenceRecords, user?.email ?? user?.id, now);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['dashboard'],
    queryFn: DashboardService.getData,
  });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const query = search.trim().toLowerCase();
  const filteredActions = (data?.quickActions ?? []).filter((action: QuickAction) => (
    !query || action.label.toLowerCase().includes(query)
  ));
  const filteredActivity = (data?.recentActivity ?? []).filter((item: ActivityItem) => (
    !query || `${item.title} ${item.subtitle}`.toLowerCase().includes(query)
  ));
  const filteredWarehouses = (data?.operationsByWarehouse ?? []).filter((wh) => (
    !query || wh.label.toLowerCase().includes(query)
  ));

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerTop}>
          <BurgerButton />
          <View style={styles.headerIdentity}>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.userName}>{user?.firstName ?? 'User'} {user?.lastName ?? ''}</Text>
            <Text style={styles.role}>{user?.warehouseName ?? 'HH WMS'}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => router.push('/(app)/notifications/index')}
              accessibilityRole="button"
              accessibilityLabel={`Notifications, ${unreadCount} unread`}
            >
              <MaterialCommunityIcons name="bell-outline" size={24} color={Colors.textInverse} />
              {unreadCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Date + summary pill */}
        <View style={styles.datePill}>
          <MaterialCommunityIcons name="calendar-today" size={14} color="rgba(255,255,255,0.8)" />
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </Text>
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher une action, activité, entrepôt…"
          accessibilityLabel="Rechercher sur le tableau de bord"
          style={styles.searchBar}
        />
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {presenceStatus === 'checkout_due' ? (
          <TouchableOpacity
            style={styles.checkoutAlert}
            onPress={() => setPresenceScanOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Scanner votre sortie"
          >
            <MaterialCommunityIcons name="bell-ring-outline" size={22} color={Colors.warning} />
            <View style={styles.checkoutAlertText}>
              <Text style={styles.checkoutAlertTitle}>Il est {CHECKOUT_HOUR}h00 — Sortie à scanner</Text>
              <Text style={styles.checkoutAlertSub}>Touchez ici pour scanner le QR code de sortie.</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.warning} />
          </TouchableOpacity>
        ) : null}

        {/* Stats Grid */}
        <SectionHeader title="Today's Overview" />
        {isLoading ? (
          <View style={styles.statsGrid}>
            {[0, 1, 2, 3].map((i) => <SkeletonCard key={i} lines={2} />)}
          </View>
        ) : (
          <View style={styles.statsGrid}>
            <StatCard
              value={data?.stats.todayTrucks ?? 0}
              label="Today's Trucks"
              icon="truck"
              iconBg={Colors.primary}
              trend={data?.stats.trucksTrend}
              trendLabel="vs yesterday"
              onPress={() => router.push('/trucks')}
            />
            <StatCard
              value={data?.stats.pendingOperations ?? 0}
              label="Pending Ops"
              icon="clock-outline"
              iconBg={Colors.warning}
              onPress={() => router.push('/trucks')}
            />
            <StatCard
              value={data?.stats.completedOperations ?? 0}
              label="Completed"
              icon="check-circle"
              iconBg={Colors.success}
              trend={data?.stats.operationsTrend}
            />
            <StatCard
              value={data?.stats.pendingInspections ?? 0}
              label="Pending Insp."
              icon="clipboard-alert"
              iconBg={Colors.tertiary}
              onPress={() => router.push('/(app)/inspection/index')}
            />
          </View>
        )}

        {/* Weight Summary */}
        {data && (
          <View style={styles.weightCard}>
            <LinearGradient colors={Colors.gradientCard} style={styles.weightGradient}>
              <MaterialCommunityIcons name="scale" size={32} color="rgba(255,255,255,0.9)" />
              <View style={styles.weightInfo}>
                <Text style={styles.weightLabel}>Total Weight Today</Text>
                <Text style={styles.weightValue}>
                  {(data.stats.totalWeightToday / 1000).toFixed(1)} tonnes
                </Text>
                <Text style={styles.weightSub}>{data.stats.pendingWeighbridge} pending weighbridge entries</Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push('/(app)/weighbridge/index')}
                style={styles.weightBtn}
                accessibilityRole="button"
                accessibilityLabel="View weighbridge"
              >
                <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.textInverse} />
              </TouchableOpacity>
            </LinearGradient>
          </View>
        )}

        {/* Quick Actions */}
        <SectionHeader title="Quick Actions" />
        {isLoading ? (
          <SkeletonCard />
        ) : filteredActions.length === 0 ? (
          <Text style={styles.emptySearchText}>Aucune action trouvée.</Text>
        ) : (
          <View style={styles.actionsGrid}>
            {filteredActions.map((action: QuickAction) => (
              <TouchableOpacity
                key={action.id}
                style={[styles.actionBtn, { backgroundColor: action.bgColor }]}
                onPress={() => router.push(action.route as any)}
                accessibilityRole="button"
                accessibilityLabel={action.label}
              >
                <MaterialCommunityIcons name={action.icon as any} size={26} color={action.color} />
                <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Recent Activity */}
        <SectionHeader
          title="Recent Activity"
          actionLabel="See all"
          onAction={() => router.push('/trucks')}
        />
        {isLoading ? (
          <SkeletonCard lines={4} />
        ) : filteredActivity.length === 0 ? (
          <Text style={styles.emptySearchText}>Aucune activité trouvée.</Text>
        ) : (
          <View style={styles.activityCard}>
            {filteredActivity.map((item: ActivityItem, idx: number) => (
              <View key={item.id}>
                <View style={styles.activityItem}>
                  <View style={[styles.activityIcon, { backgroundColor: item.color ? item.color + '20' : Colors.surfaceVariant }]}>
                    <MaterialCommunityIcons name={item.icon as any} size={18} color={item.color ?? Colors.textTertiary} />
                  </View>
                  <View style={styles.activityText}>
                    <Text style={styles.activityTitle}>{item.title}</Text>
                    <Text style={styles.activitySubtitle}>{item.subtitle}</Text>
                  </View>
                  <Text style={styles.activityTime}>
                    {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                  </Text>
                </View>
                {idx < (filteredActivity.length - 1) && <View style={styles.activityDivider} />}
              </View>
            ))}
          </View>
        )}

        {/* Warehouse Stats */}
        <SectionHeader title="Warehouse Summary" />
        {isLoading ? <SkeletonCard /> : filteredWarehouses.length === 0 ? (
          <Text style={styles.emptySearchText}>Aucun entrepôt trouvé.</Text>
        ) : (
          <View style={styles.warehouseGrid}>
            {filteredWarehouses.map((wh) => (
              <View key={wh.label} style={styles.whCard}>
                <View style={[styles.whBar, { backgroundColor: wh.color ?? Colors.primary }]}>
                  <View style={[styles.whFill, { height: `${Math.min(100, wh.value)}%`, backgroundColor: wh.color ?? Colors.primary }]} />
                </View>
                <Text style={styles.whValue}>{wh.value}%</Text>
                <Text style={styles.whLabel} numberOfLines={1}>{wh.label}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 110 }} />
      </ScrollView>

      <DashboardSpeedDial
        onPresencePress={() => setPresenceScanOpen(true)}
        onOvertimePress={() => setOvertimeFormOpen(true)}
      />
      <PresenceScanModal
        visible={presenceScanOpen}
        onClose={() => setPresenceScanOpen(false)}
        onSuccess={() => router.push('/modules/presence' as never)}
      />
      <OvertimeFormModal
        visible={overtimeFormOpen}
        onClose={() => setOvertimeFormOpen(false)}
        onSuccess={() => router.push('/modules/heures-supplementaires' as never)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  searchBar: { marginTop: Spacing.md },
  emptySearchText: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.base },
  checkoutAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.warningSurface,
    borderWidth: 1,
    borderColor: Colors.secondaryContainer,
    borderRadius: Radius.card,
    padding: Spacing.md,
    marginTop: Spacing.base,
  },
  checkoutAlertText: { flex: 1 },
  checkoutAlertTitle: { ...Typography.titleSmall, color: Colors.warning },
  checkoutAlertSub: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  headerTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: Spacing.sm, marginBottom: Spacing.base },
  headerIdentity: { flex: 1 },
  greeting: { ...Typography.bodyMedium, color: 'rgba(255,255,255,0.8)' },
  userName: { ...Typography.headlineSmall, color: Colors.textInverse },
  role: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: Spacing.sm },
  headerBtn: { position: 'relative', padding: Spacing.xs },
  notifBadge: { position: 'absolute', top: 0, right: 0, backgroundColor: Colors.error, borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  notifBadgeText: { ...Typography.labelSmall, color: Colors.textInverse, fontSize: 9 },
  datePill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: Spacing.sm, paddingVertical: 6, borderRadius: Radius.full, alignSelf: 'flex-start' },
  dateText: { ...Typography.labelSmall, color: 'rgba(255,255,255,0.85)' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.base },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.base },
  weightCard: { borderRadius: Radius.card, overflow: 'hidden', marginBottom: Spacing.base, ...Shadows.md },
  weightGradient: { flexDirection: 'row', alignItems: 'center', padding: Spacing.base, gap: Spacing.md },
  weightInfo: { flex: 1 },
  weightLabel: { ...Typography.labelMedium, color: 'rgba(255,255,255,0.8)' },
  weightValue: { ...Typography.headlineSmall, color: Colors.textInverse },
  weightSub: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.7)' },
  weightBtn: { padding: Spacing.sm },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.base },
  actionBtn: {
    width: (width - Spacing.base * 2 - Spacing.sm * 2) / 3,
    aspectRatio: 1,
    borderRadius: Radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    ...Shadows.sm,
  },
  actionLabel: { ...Typography.labelSmall, textAlign: 'center' },
  activityCard: { backgroundColor: Colors.surface, borderRadius: Radius.card, ...Shadows.card, borderWidth: 1, borderColor: Colors.cardBorder, marginBottom: Spacing.base, overflow: 'hidden' },
  activityItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.sm },
  activityIcon: { width: 36, height: 36, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  activityText: { flex: 1 },
  activityTitle: { ...Typography.bodyMedium, color: Colors.textPrimary },
  activitySubtitle: { ...Typography.bodySmall, color: Colors.textSecondary },
  activityTime: { ...Typography.labelSmall, color: Colors.textTertiary },
  activityDivider: { height: 1, backgroundColor: Colors.divider, marginHorizontal: Spacing.md },
  warehouseGrid: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.base, backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.base, ...Shadows.card, borderWidth: 1, borderColor: Colors.cardBorder },
  whCard: { flex: 1, alignItems: 'center', gap: 4 },
  whBar: { width: 36, height: 80, borderRadius: Radius.sm, backgroundColor: Colors.surfaceVariant, overflow: 'hidden', justifyContent: 'flex-end' },
  whFill: { width: '100%', borderRadius: Radius.sm },
  whValue: { ...Typography.titleSmall, color: Colors.textPrimary },
  whLabel: { ...Typography.labelSmall, color: Colors.textTertiary, textAlign: 'center' },
});
