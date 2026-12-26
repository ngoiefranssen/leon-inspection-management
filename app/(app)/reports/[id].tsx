import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { EmptyState } from '@/components/feedback/States';
import { Colors, Typography, Spacing } from '@/theme';

export default function ReportDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} onPress={() => router.back()} />
          <Text style={styles.headerTitle}>Report #{id}</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>
      
      <EmptyState 
        title="Coming Soon" 
        subtitle="This report module is currently under development for Phase 2." 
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
