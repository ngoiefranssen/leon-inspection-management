import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { NotificationCard } from '@/components/cards/NotificationCard';
import { EmptyState } from '@/components/feedback/States';
import { SearchBar } from '@/components/forms/SearchBar';
import { useNotificationStore, useSettingsStore } from '@/store';
import { useI18n } from '@/i18n';
import type { Notification } from '@/types';

export default function NotificationsScreen() {
  const router = useRouter();
  const { t, language } = useI18n();
  const items = useNotificationStore((s) => s.items);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const pushEnabled = useSettingsStore((s) => s.pushNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Notification | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'unread' && item.isRead) return false;
      if (!query) return true;
      return `${item.title} ${item.body} ${item.type}`.toLowerCase().includes(query);
    });
  }, [items, filter, search]);

  const openNotification = (item: Notification) => {
    if (!item.isRead) markRead(item.id);
    setSelected({ ...item, isRead: true });
  };

  const formatWhen = (value: string) => new Date(value).toLocaleString(language === 'zh' ? 'zh-CN' : language, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel={t('back')}
          >
            <MaterialCommunityIcons name="arrow-left" size={22} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{t('notificationsTitle')}</Text>
            <Text style={styles.headerSub}>
              {unreadCount} {t('unreadNotifications')}
            </Text>
          </View>
          {unreadCount > 0 ? (
            <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn} accessibilityRole="button" accessibilityLabel={t('markAllRead')}>
              <MaterialCommunityIcons name="check-all" size={18} color={Colors.textInverse} />
              <Text style={styles.markAllText}>{t('markAllRead')}</Text>
            </TouchableOpacity>
          ) : <View style={styles.headerSpacer} />}
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder={t('searchNotifications')}
          accessibilityLabel={t('searchNotifications')}
          style={styles.searchBar}
        />
        <View style={styles.tabs}>
          {([
            { key: 'all' as const, label: t('filterAll') },
            { key: 'unread' as const, label: unreadCount > 0 ? `${t('filterUnread')} (${unreadCount})` : t('filterUnread') },
          ]).map((tab) => {
            const active = filter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => setFilter(tab.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </LinearGradient>

      {!pushEnabled ? (
        <TouchableOpacity
          style={styles.pausedBanner}
          onPress={() => router.push('/settings')}
          accessibilityRole="button"
          accessibilityLabel={t('openSettings')}
        >
          <MaterialCommunityIcons name="bell-off-outline" size={20} color={Colors.warning} />
          <View style={styles.pausedCopy}>
            <Text style={styles.pausedTitle}>{t('pushPaused')}</Text>
            <Text style={styles.pausedHint}>{t('pushPausedHint')}</Text>
          </View>
        </TouchableOpacity>
      ) : null}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <NotificationCard
            type={item.type}
            title={item.title}
            body={item.body}
            isRead={item.isRead}
            timestamp={item.createdAt}
            timeLabel={formatWhen(item.createdAt)}
            markReadLabel={t('markRead')}
            onPress={() => openNotification(item)}
            onMarkRead={() => markRead(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title={filter === 'unread' ? t('emptyUnread') : t('emptyNotifications')}
            subtitle={filter === 'unread' ? t('emptyUnreadHint') : t('emptyNotificationsHint')}
          />
        }
      />

      <Modal visible={selected !== null} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSelected(null)} accessibilityLabel={t('close')} />
          <View style={styles.modalCard}>
            <Text style={styles.modalEyebrow}>{t('notificationDetail')}</Text>
            <Text style={styles.modalTitle}>{selected?.title}</Text>
            <Text style={styles.modalTime}>{selected ? formatWhen(selected.createdAt) : ''}</Text>
            <Text style={styles.modalBody}>{selected?.body}</Text>
            {selected?.actionUrl ? (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => {
                  const href = selected.actionUrl;
                  setSelected(null);
                  if (href) router.push(href as never);
                }}
                accessibilityRole="button"
                accessibilityLabel={t('openRelated')}
              >
                <Text style={styles.primaryBtnText}>{t('openRelated')}</Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity style={styles.closeBtn} onPress={() => setSelected(null)} accessibilityRole="button">
              <Text style={styles.closeText}>{t('close')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingHorizontal: Spacing.base, paddingBottom: Spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  headerText: { flex: 1 },
  headerTitle: { ...Typography.headlineSmall, color: Colors.textInverse },
  headerSub: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  headerSpacer: { width: 40 },
  searchBar: { marginBottom: Spacing.sm },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  markAllText: { ...Typography.labelSmall, color: Colors.textInverse },
  tabs: { flexDirection: 'row', gap: Spacing.base },
  tab: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.xs, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: Colors.textInverse },
  tabText: { ...Typography.labelMedium, color: 'rgba(255,255,255,0.7)' },
  tabTextActive: { color: Colors.textInverse, fontWeight: '700' },
  pausedBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.card,
    backgroundColor: Colors.warningSurface,
    borderWidth: 1,
    borderColor: Colors.secondaryContainer,
  },
  pausedCopy: { flex: 1 },
  pausedTitle: { ...Typography.titleSmall, color: Colors.warning },
  pausedHint: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  listContent: { padding: Spacing.base, paddingBottom: 100 },
  modalBackdrop: { flex: 1, justifyContent: 'center', padding: Spacing.base, backgroundColor: 'rgba(13,13,43,0.45)' },
  modalCard: { backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.base, ...Shadows.xl },
  modalEyebrow: { ...Typography.labelSmall, color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.6 },
  modalTitle: { ...Typography.titleMedium, color: Colors.textPrimary, marginTop: Spacing.xs },
  modalTime: { ...Typography.bodySmall, color: Colors.textTertiary, marginTop: 4 },
  modalBody: { ...Typography.bodyMedium, color: Colors.textSecondary, marginTop: Spacing.md, lineHeight: 22 },
  primaryBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: Radius.button,
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  primaryBtnText: { ...Typography.labelLarge, color: Colors.textInverse },
  closeBtn: { alignItems: 'center', marginTop: Spacing.sm, paddingVertical: Spacing.sm },
  closeText: { ...Typography.labelLarge, color: Colors.primary },
});
