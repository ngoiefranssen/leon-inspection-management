import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { EmptyState } from '@/components/feedback/States';
import { Colors, Typography, Spacing } from '@/theme';

export default function AdminUsersScreen() {
  const router = useRouter();

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientDark} style={styles.header}>
        <View style={styles.headerRow}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} onPress={() => router.back()} />
          <Text style={styles.headerTitle}>Users</Text>
          <MaterialCommunityIcons name="plus" size={24} color={Colors.textInverse} />
        </View>
      </LinearGradient>
      
      <EmptyState 
        title="User Management" 
        subtitle="This administration module will allow managing operators, inspectors, and admins." 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
});
