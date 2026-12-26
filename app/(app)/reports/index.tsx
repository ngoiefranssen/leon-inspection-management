import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { SearchBar } from '@/components/forms/SearchBar';
import { EmptyState } from '@/components/feedback/States';

const REPORTS = [
  { id: 'r1', title: 'Daily Logistics Summary', icon: 'truck-fast', desc: 'Overview of all truck movements for the day', color: Colors.primary },
  { id: 'r2', title: 'Weighbridge Variance', icon: 'scale-balance', desc: 'Discrepancies in net weight measurements', color: Colors.warning },
  { id: 'r3', title: 'Inspection Anomalies', icon: 'clipboard-alert', desc: 'Trucks flagged during visual inspection', color: Colors.error },
  { id: 'r4', title: 'Operator Performance', icon: 'account-hard-hat', desc: 'Metrics per warehouse operator', color: Colors.tertiary },
];

export default function ReportsScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const filteredReports = REPORTS.filter((item) => (
    !query || `${item.title} ${item.desc}`.toLowerCase().includes(query)
  ));

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Reports & Analytics</Text>
          <View style={{ width: 24 }} />
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un rapport…"
          accessibilityLabel="Rechercher un rapport"
          style={styles.searchBar}
        />
      </LinearGradient>

      <FlatList
        data={filteredReports}
        keyExtractor={i => i.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="Aucun rapport trouvé" />}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => router.push(`/(app)/reports/${item.id}` as any)}>
            <View style={[styles.iconBox, { backgroundColor: item.color + '20' }]}>
              <MaterialCommunityIcons name={item.icon as any} size={28} color={item.color} />
            </View>
            <View style={styles.info}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.desc}>{item.desc}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.textTertiary} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  searchBar: { marginTop: Spacing.md },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  list: { padding: Spacing.base },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.md, marginBottom: Spacing.sm, ...Shadows.sm, borderWidth: 1, borderColor: Colors.cardBorder },
  iconBox: { width: 48, height: 48, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
  info: { flex: 1 },
  title: { ...Typography.titleSmall, color: Colors.textPrimary, marginBottom: 2 },
  desc: { ...Typography.bodySmall, color: Colors.textSecondary },
});
