import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Typography, Spacing, Radius } from '@/theme';
import { BurgerButton } from '@/components/layout/BurgerMenu';
import { NotificationCard } from '@/components/cards/NotificationCard';
import { EmptyState } from '@/components/feedback/States';
import { SearchBar } from '@/components/forms/SearchBar';
import { useNotificationStore } from '@/store';


export default function NotificationsScreen() {
  const router = useRouter();
  const { unreadCount, clearUnread, decrementUnread } = useNotificationStore();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [search, setSearch] = useState('');

  const [notifications, setNotifications] = useState<any[]>([
    { id: '1', type: 'truck_arrived', title: 'Truck Arrived', body: 'Truck HH-2024-001 has arrived at the gate.', isRead: false, timestamp: new Date().toISOString() },
    { id: '2', type: 'inspection_required', title: 'Inspection Required', body: 'Pending inspection for truck HH-2024-002.', isRead: false, timestamp: new Date(Date.now() - 3600000).toISOString() }
  ]);

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    decrementUnread();
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    clearUnread();
  };

  const query = search.trim().toLowerCase();
  const filteredData = notifications.filter((n) => {
    if (filter !== 'all' && n.isRead) return false;
    if (!query) return true;
    return [n.title, n.body, n.type].filter(Boolean).join(' ').toLowerCase().includes(query);
  });

  const handlePress = (notif: any) => {
    if (!notif.isRead) markAsRead(notif.id);
    if (notif.actionUrl) {
      router.push(notif.actionUrl as any);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <BurgerButton />
          <Text style={[styles.headerTitle, styles.headerTitleFlex]}>Alerts</Text>
          {unreadCount > 0 && (
            <TouchableOpacity onPress={markAllAsRead} style={styles.markAllBtn}>
              <MaterialCommunityIcons name="check-all" size={18} color={Colors.textInverse} />
              <Text style={styles.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher une notification…"
          accessibilityLabel="Rechercher une notification"
          style={styles.searchBar}
        />
        <View style={styles.tabs}>
          <TouchableOpacity 
            style={[styles.tab, filter === 'all' && styles.tabActive]} 
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.tabText, filter === 'all' && styles.tabTextActive]}>All</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, filter === 'unread' && styles.tabActive]} 
            onPress={() => setFilter('unread')}
          >
            <Text style={[styles.tabText, filter === 'unread' && styles.tabTextActive]}>
              Unread {unreadCount > 0 ? `(${unreadCount})` : ''}
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <NotificationCard
            type={item.type}
            title={item.title}
            body={item.body}
            isRead={item.isRead}
            timestamp={item.timestamp}
            onPress={() => handlePress(item)}
            onMarkRead={() => markAsRead(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState 
            title={filter === 'unread' ? "You're all caught up!" : "No notifications yet"} 
            subtitle="When you get alerts, they'll show up here."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm, marginBottom: Spacing.md },
  searchBar: { marginBottom: Spacing.sm },
  headerTitle: { ...Typography.headlineSmall, color: Colors.textInverse },
  headerTitleFlex: { flex: 1, marginLeft: Spacing.sm },
  markAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: Spacing.sm, paddingVertical: 6, borderRadius: Radius.full },
  markAllText: { ...Typography.labelSmall, color: Colors.textInverse },
  tabs: { flexDirection: 'row', gap: Spacing.base },
  tab: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.xs, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: Colors.secondary },
  tabText: { ...Typography.labelMedium, color: 'rgba(255,255,255,0.7)' },
  tabTextActive: { color: Colors.textInverse, fontWeight: 'bold' },
  listContent: { padding: Spacing.base, paddingBottom: 100 },
});
