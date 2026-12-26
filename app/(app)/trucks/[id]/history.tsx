import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { SkeletonList, EmptyState, ErrorState } from '@/components/feedback/States';
import { SearchBar } from '@/components/forms/SearchBar';
import { TruckService } from '@/services/truck.service';
import { format } from 'date-fns';

const EVENT_ICONS: Record<string, string> = {
  registration: 'file-document',
  inspection: 'clipboard-check',
  weighbridge: 'scale',
  status_change: 'swap-horizontal',
  edit: 'pencil',
};

export default function TruckHistoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [search, setSearch] = useState('');

  const { data: truck } = useQuery({
    queryKey: ['truck', id],
    queryFn: () => TruckService.getById(id),
    enabled: !!id,
  });

  const { data: history, isLoading, isError } = useQuery({
    queryKey: ['truck-history', id],
    queryFn: () => TruckService.getHistory(id),
    enabled: !!id,
  });

  const query = search.trim().toLowerCase();
  const filteredHistory = (history ?? []).filter((item) => (
    !query || `${item.eventType} ${item.description} ${item.performedBy}`.toLowerCase().includes(query)
  ));

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={styles.headerTitle}>History Log</Text>
            <Text style={styles.headerSub}>{truck?.truckNumber}</Text>
          </View>
          <View style={{ width: 24 }} />
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un événement, utilisateur…"
          accessibilityLabel="Rechercher dans l'historique"
          style={styles.searchBar}
        />
      </LinearGradient>

      {isLoading ? (
        <View style={styles.content}><SkeletonList count={5} /></View>
      ) : isError ? (
        <ErrorState message="Could not load history" />
      ) : (
        <FlatList
          data={filteredHistory}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => {
            const isLast = index === filteredHistory.length - 1;
            return (
              <View style={styles.timelineItem}>
                <View style={styles.timelineGraphic}>
                  <View style={styles.dot}>
                    <MaterialCommunityIcons name={EVENT_ICONS[item.eventType] as any || 'clock'} size={14} color={Colors.textInverse} />
                  </View>
                  {!isLast && <View style={styles.line} />}
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.time}>{format(new Date(item.createdAt), 'dd MMM yyyy, HH:mm')}</Text>
                  <View style={styles.card}>
                    <Text style={styles.eventType}>{item.eventType.replace('_', ' ').toUpperCase()}</Text>
                    <Text style={styles.desc}>{item.description}</Text>
                    <Text style={styles.user}>By: {item.performedBy}</Text>
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={<EmptyState title="No history found" subtitle="No events recorded for this truck yet" />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  searchBar: { marginTop: Spacing.md },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  headerSub: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.7)' },
  content: { padding: Spacing.base },
  listContent: { padding: Spacing.base },
  timelineItem: { flexDirection: 'row', minHeight: 80 },
  timelineGraphic: { width: 40, alignItems: 'center' },
  dot: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  line: { width: 2, flex: 1, backgroundColor: Colors.divider, marginTop: -4, marginBottom: -4 },
  timelineContent: { flex: 1, paddingBottom: Spacing.base },
  time: { ...Typography.labelSmall, color: Colors.textTertiary, marginBottom: 4 },
  card: { backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: Radius.card, ...Shadows.xs, borderWidth: 1, borderColor: Colors.cardBorder },
  eventType: { ...Typography.labelSmall, color: Colors.primary, marginBottom: 2 },
  desc: { ...Typography.bodyMedium, color: Colors.textPrimary, marginBottom: Spacing.xs },
  user: { ...Typography.bodySmall, color: Colors.textSecondary },
});
