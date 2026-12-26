import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { SkeletonCard, ErrorState } from '@/components/feedback/States';
import { WeighbridgeService } from '@/services/weighbridge.service';
import { useUIStore } from '@/store';
import { format } from 'date-fns';

export default function WeighbridgeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const { data: entry, isLoading, isError } = useQuery({
    queryKey: ['weighbridge', id],
    queryFn: () => WeighbridgeService.getById(id),
    enabled: !!id,
  });

  const voidMutation = useMutation({
    mutationFn: () => WeighbridgeService.void(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weighbridge'] });
      showSnackbar('Record voided successfully', 'success');
      router.back();
    },
    onError: () => showSnackbar('Failed to void record', 'error'),
  });

  if (isLoading) return <View style={styles.root}><SkeletonCard lines={6} /></View>;
  if (isError || !entry) return <ErrorState message="Record not found" />;

  const isCompleted = entry.status === 'completed';

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Weighbridge Record</Text>
          <View style={{ width: 24 }} />
        </View>
        <Text style={styles.refText}>{entry.referenceNumber}</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        
        {/* Weight Box */}
        <View style={styles.weightBox}>
          <View style={styles.weightItem}>
            <Text style={styles.weightLabel}>GROSS</Text>
            <Text style={styles.weightValue}>{entry.grossWeight.toLocaleString()} <Text style={styles.unit}>kg</Text></Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.weightItem}>
            <Text style={styles.weightLabel}>TARE</Text>
            <Text style={styles.weightValue}>{entry.tareWeight.toLocaleString()} <Text style={styles.unit}>kg</Text></Text>
          </View>
        </View>

        <View style={styles.netBox}>
          <Text style={styles.netLabel}>CERTIFIED NET WEIGHT</Text>
          <Text style={styles.netValue}>{entry.netWeight.toLocaleString()} <Text style={styles.netUnit}>kg</Text></Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Details</Text>
          <View style={styles.row}>
            <MaterialCommunityIcons name="truck" size={18} color={Colors.textTertiary} />
            <Text style={styles.dataLabel}>Truck:</Text>
            <Text style={styles.dataValue}>{entry.truckNumber}</Text>
          </View>
          <View style={styles.row}>
            <MaterialCommunityIcons name="account-hard-hat" size={18} color={Colors.textTertiary} />
            <Text style={styles.dataLabel}>Operator:</Text>
            <Text style={styles.dataValue}>{entry.operatorName}</Text>
          </View>
          <View style={styles.row}>
            <MaterialCommunityIcons name="warehouse" size={18} color={Colors.textTertiary} />
            <Text style={styles.dataLabel}>Location:</Text>
            <Text style={styles.dataValue}>{entry.warehouseName}</Text>
          </View>
          <View style={styles.row}>
            <MaterialCommunityIcons name="clock-outline" size={18} color={Colors.textTertiary} />
            <Text style={styles.dataLabel}>Time:</Text>
            <Text style={styles.dataValue}>{format(new Date(entry.weighedAt), 'dd MMM yyyy, HH:mm')}</Text>
          </View>
          {entry.notes && (
            <View style={{ marginTop: Spacing.sm }}>
              <Text style={styles.dataLabel}>Notes:</Text>
              <Text style={[styles.dataValue, { marginTop: 4 }]}>{entry.notes}</Text>
            </View>
          )}
        </View>

        {isCompleted && (
          <TouchableOpacity 
            style={styles.voidBtn}
            onPress={() => {
              Alert.alert('Void Record', 'Are you sure you want to void this weighbridge entry? This action is logged and cannot be undone.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Void Record', style: 'destructive', onPress: () => voidMutation.mutate() }
              ]);
            }}
          >
            <MaterialCommunityIcons name="cancel" size={20} color={Colors.error} />
            <Text style={styles.voidBtnText}>Void Record</Text>
          </TouchableOpacity>
        )}
        
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base, alignItems: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  refText: { ...Typography.titleMedium, color: 'rgba(255,255,255,0.9)', marginTop: Spacing.sm },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.base, paddingTop: Spacing.xl },
  weightBox: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: Radius.card, ...Shadows.sm, marginTop: -60, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.cardBorder },
  weightItem: { flex: 1, padding: Spacing.lg, alignItems: 'center' },
  weightLabel: { ...Typography.labelSmall, color: Colors.textSecondary, marginBottom: Spacing.xs },
  weightValue: { ...Typography.headlineSmall, color: Colors.textPrimary },
  unit: { ...Typography.bodyMedium, color: Colors.textTertiary },
  separator: { width: 1, backgroundColor: Colors.divider, marginVertical: Spacing.base },
  netBox: { backgroundColor: Colors.primaryContainer, borderRadius: Radius.card, padding: Spacing.xl, alignItems: 'center', marginBottom: Spacing.base, ...Shadows.md },
  netLabel: { ...Typography.labelMedium, color: 'rgba(255,255,255,0.8)', marginBottom: Spacing.xs, letterSpacing: 1 },
  netValue: { ...Typography.displaySmall, color: Colors.textInverse },
  netUnit: { ...Typography.titleMedium, color: 'rgba(255,255,255,0.8)' },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.base, ...Shadows.xs, borderWidth: 1, borderColor: Colors.cardBorder, marginBottom: Spacing.lg },
  cardTitle: { ...Typography.titleMedium, color: Colors.textPrimary, marginBottom: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, gap: Spacing.sm },
  dataLabel: { ...Typography.bodyMedium, color: Colors.textSecondary, width: 80 },
  dataValue: { ...Typography.bodyMedium, color: Colors.textPrimary, flex: 1, fontWeight: '500' },
  voidBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs, padding: Spacing.md, borderRadius: Radius.button, backgroundColor: Colors.errorSurface, borderWidth: 1, borderColor: 'rgba(198,40,40,0.3)' },
  voidBtnText: { ...Typography.labelLarge, color: Colors.error },
});
