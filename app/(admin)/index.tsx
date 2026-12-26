import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { SearchBar } from '@/components/forms/SearchBar';
import { EmptyState } from '@/components/feedback/States';

const ADMIN_MODULES = [
  { id: 'users', title: 'User Management', icon: 'account-group', desc: 'Manage operators, inspectors, and admins', color: Colors.primary },
  { id: 'roles', title: 'Role & Permissions', icon: 'shield-account', desc: 'Configure access levels', color: Colors.secondary },
  { id: 'warehouses', title: 'Warehouses', icon: 'warehouse', desc: 'Manage physical locations', color: Colors.tertiary },
  { id: 'departments', title: 'Departments', icon: 'domain', desc: 'Manage organizational units', color: Colors.info },
  { id: 'audit', title: 'Audit Logs', icon: 'history', desc: 'View system activity history', color: Colors.warning },
];

export default function AdminDashboardScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const filteredModules = ADMIN_MODULES.filter((item) => (
    !query || `${item.title} ${item.desc}`.toLowerCase().includes(query)
  ));

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientDark} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.replace('/(app)/dashboard')}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Administration</Text>
          <View style={{ width: 24 }} />
        </View>
        <Text style={styles.headerSub}>Manage system settings and organizations</Text>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un module…"
          accessibilityLabel="Rechercher un module d'administration"
          style={styles.searchBar}
        />
      </LinearGradient>

      <FlatList
        data={filteredModules}
        keyExtractor={i => i.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="Aucun module trouvé" />}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => router.push(`/(admin)/${item.id}` as any)}>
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
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  headerSub: { ...Typography.bodyMedium, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: Spacing.sm },
  searchBar: { marginTop: Spacing.md },
  list: { padding: Spacing.base },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.md, marginBottom: Spacing.sm, ...Shadows.sm, borderWidth: 1, borderColor: Colors.cardBorder },
  iconBox: { width: 48, height: 48, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
  info: { flex: 1 },
  title: { ...Typography.titleSmall, color: Colors.textPrimary, marginBottom: 2 },
  desc: { ...Typography.bodySmall, color: Colors.textSecondary },
});
