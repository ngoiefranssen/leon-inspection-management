import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { BurgerButton } from '@/components/layout/BurgerMenu';
import { CreateFab } from '@/components/layout/CreateFab';
import { EmptyState } from '@/components/feedback/States';
import { DateRangeFilterField } from '@/components/forms/DateRangeFilterField';
import { SearchBar } from '@/components/forms/SearchBar';
import { PresenceScanModal } from '@/components/presence/PresenceScanModal';
import { WeeklyQrModal } from '@/components/qr/WeeklyQrModal';
import {
  CHECKOUT_HOUR,
  getTodayPresenceStatus,
  usePresenceStore,
} from '@/store/presenceStore';
import { formatRemainingValidity, useWeeklyQrStore } from '@/store/weeklyQrStore';
import { useAuthStore } from '@/store';
import { formatFilterDate } from '@/utils/dateFilter';
import { getPayrollPeriod, isDateKeyInRange } from '@/utils/payrollPeriod';

function formatTime(iso?: string) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export function PresenceScreen() {
  const user = useAuthStore((s) => s.user);
  const records = usePresenceStore((s) => s.records);
  const currentQr = useWeeklyQrStore((s) => s.current);
  const ensureCurrentQr = useWeeklyQrStore((s) => s.ensureCurrent);

  const initialPeriod = getPayrollPeriod();
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState(initialPeriod.from);
  const [toDate, setToDate] = useState(initialPeriod.to);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    ensureCurrentQr(new Date());
    const timer = setInterval(() => {
      const tick = new Date();
      ensureCurrentQr(tick);
      setNow(tick);
    }, 30000);
    return () => clearInterval(timer);
  }, [ensureCurrentQr]);

  const userCode = user?.email ?? user?.id;
  const todayStatus = getTodayPresenceStatus(records, userCode, now);
  const canScanNow = todayStatus === 'not_scanned' || todayStatus === 'checkout_due';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((item) => {
      if (!isDateKeyInRange(item.dateKey, fromDate, toDate)) return false;
      if (q) {
        const haystack = `${item.name} ${item.code} ${item.dateKey}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [records, search, fromDate, toDate]);

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <BurgerButton />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>PRÉSENCE</Text>
            <Text style={styles.headerSub}>
              {filtered.length} présence{filtered.length > 1 ? 's' : ''} · {fromDate} au {toDate}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.qrHeaderBtn}
            onPress={() => {
              ensureCurrentQr(new Date());
              setQrModalOpen(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Afficher le QR code de la semaine"
          >
            <MaterialCommunityIcons name="qrcode" size={22} color={Colors.textInverse} />
          </TouchableOpacity>
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un nom, code badge…"
          accessibilityLabel="Rechercher une présence"
          style={styles.searchBar}
        />
      </LinearGradient>

      <DateRangeFilterField
        from={fromDate}
        to={toDate}
        onChangeFrom={setFromDate}
        onChangeTo={setToDate}
      />

      <TouchableOpacity
        style={styles.qrStrip}
        onPress={() => {
          ensureCurrentQr(new Date());
          setQrModalOpen(true);
        }}
        accessibilityRole="button"
      >
        <MaterialCommunityIcons name="qrcode" size={18} color={Colors.primary} />
        <Text style={styles.qrStripText} numberOfLines={1}>
          QR de la semaine · {formatRemainingValidity(currentQr, now)}
        </Text>
        <Text style={styles.qrStripLink}>Voir</Text>
      </TouchableOpacity>

      {todayStatus === 'checkout_due' ? (
        <View style={[styles.banner, styles.bannerDue]}>
          <MaterialCommunityIcons name="bell-ring-outline" size={22} color={Colors.warning} />
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>Il est {CHECKOUT_HOUR}h00 — Sortie à scanner</Text>
            <Text style={styles.bannerBody}>
              Il est temps de scanner le QR code de sortie pour clôturer votre présence.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.bannerBtn}
            onPress={() => setScannerOpen(true)}
            accessibilityRole="button"
          >
            <Text style={styles.bannerBtnText}>Scanner</Text>
          </TouchableOpacity>
        </View>
      ) : todayStatus === 'waiting_checkout' ? (
        <View style={[styles.banner, styles.bannerWait]}>
          <MaterialCommunityIcons name="check-circle-outline" size={20} color={Colors.info} />
          <Text style={styles.bannerWaitText}>
            Entrée scannée ce matin. La sortie pourra être scannée à {CHECKOUT_HOUR}h00.
          </Text>
        </View>
      ) : todayStatus === 'completed' ? (
        <View style={[styles.banner, styles.bannerDone]}>
          <MaterialCommunityIcons name="check-all" size={20} color={Colors.success} />
          <Text style={styles.bannerDoneText}>
            Entrée et sortie enregistrées pour aujourd'hui.
          </Text>
        </View>
      ) : null}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="Aucune présence"
            subtitle={
              search.trim()
                ? 'Aucune présence ne correspond aux filtres sélectionnés.'
                : 'Aucune présence enregistrée pour la période du 25 au 25.'
            }
          />
        }
        renderItem={({ item }) => {
          const completed = Boolean(item.checkOutAt);
          return (
            <View style={styles.card}>
              <View style={[styles.iconBox, completed ? styles.iconDone : styles.iconIn]}>
                <MaterialCommunityIcons
                  name={completed ? 'check-circle-outline' : 'qrcode-scan'}
                  size={22}
                  color={completed ? Colors.success : Colors.primary}
                />
              </View>
              <View style={styles.cardBody}>
                <View style={styles.titleRow}>
                  <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                  <View style={[styles.badge, completed ? styles.badgeDone : styles.badgeIn]}>
                    <Text style={[styles.badgeText, completed ? styles.badgeTextDone : styles.badgeTextIn]}>
                      {completed ? 'Complet' : 'Entrée'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.date}>{formatFilterDate(item.dateKey)}</Text>
                <View style={styles.timesRow}>
                  <Text style={styles.time}>Entrée : {formatTime(item.checkInAt)}</Text>
                  <Text style={styles.time}>
                    Sortie : {item.checkOutAt ? formatTime(item.checkOutAt) : `${CHECKOUT_HOUR}h00`}
                  </Text>
                </View>
              </View>
            </View>
          );
        }}
      />

      {canScanNow ? (
        <CreateFab
          label={todayStatus === 'checkout_due' ? 'Scanner sortie' : 'Scanner QR'}
          onPress={() => setScannerOpen(true)}
        />
      ) : null}

      <PresenceScanModal
        visible={scannerOpen}
        onClose={() => setScannerOpen(false)}
      />

      <WeeklyQrModal visible={qrModalOpen} onClose={() => setQrModalOpen(false)} />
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
  qrHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  qrStripText: { ...Typography.labelMedium, color: Colors.primary, flex: 1 },
  qrStripLink: { ...Typography.labelMedium, color: Colors.primary, fontWeight: '700' },
  searchBar: { marginTop: Spacing.md },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  bannerDue: { backgroundColor: Colors.warningSurface, borderColor: Colors.secondaryContainer },
  bannerWait: { backgroundColor: Colors.infoSurface, borderColor: Colors.info },
  bannerDone: { backgroundColor: Colors.successSurface, borderColor: Colors.success },
  bannerText: { flex: 1 },
  bannerTitle: { ...Typography.titleSmall, color: Colors.warning },
  bannerBody: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  bannerBtn: {
    backgroundColor: Colors.secondaryContainer,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  bannerBtnText: { ...Typography.labelMedium, color: Colors.textInverse },
  bannerWaitText: { ...Typography.bodySmall, color: Colors.info, flex: 1 },
  bannerDoneText: { ...Typography.bodySmall, color: Colors.success, flex: 1 },
  list: { paddingHorizontal: Spacing.base, paddingTop: Spacing.base, paddingBottom: 120 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconIn: { backgroundColor: Colors.primarySurface },
  iconDone: { backgroundColor: Colors.successSurface },
  cardBody: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  name: { ...Typography.titleSmall, color: Colors.textPrimary, flex: 1 },
  badge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.full },
  badgeIn: { backgroundColor: Colors.primarySurface },
  badgeDone: { backgroundColor: Colors.successSurface },
  badgeText: { ...Typography.labelSmall, fontWeight: '600' },
  badgeTextIn: { color: Colors.primary },
  badgeTextDone: { color: Colors.success },
  date: { ...Typography.bodySmall, color: Colors.textTertiary, marginTop: 2 },
  timesRow: { flexDirection: 'row', gap: Spacing.md, marginTop: 4 },
  time: { ...Typography.labelMedium, color: Colors.textSecondary },
});
