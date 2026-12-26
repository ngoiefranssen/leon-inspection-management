import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { FormInput, AppButton } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { InspectionService } from '@/services/inspection.service';
import { TruckService } from '@/services/truck.service';
import { useAuthStore, useUIStore } from '@/store';
import { SkeletonList } from '@/components/feedback/States';
import { createInspectionSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';

export default function CreateInspectionScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const [truckId, setTruckId] = useState('');
  const [notes, setNotes] = useState('');
  const [comment, setComment] = useState('');

  const { data: trucks, isLoading: loadingTrucks } = useQuery({
    queryKey: ['trucks', 'active'],
    queryFn: () => TruckService.getAll({ status: 'active' }),
  });

  const mutation = useMutation({
    mutationFn: InspectionService.create,
    onSuccess: (inspection) => {
      queryClient.invalidateQueries({ queryKey: ['inspections'] });
      showSnackbar('Inspection started successfully', 'success');
      router.replace(`/(app)/inspection/${inspection.id}` as any);
    },
    onError: () => showSnackbar('Failed to start inspection', 'error'),
  });

  const handleSubmit = () => {
    const parsed = validateForm(createInspectionSchema, { truckId, notes, comment });
    if (!parsed.success) {
      showSnackbar(parsed.message, 'error');
      return;
    }
    mutation.mutate({
      truckId: parsed.data.truckId,
      warehouseId: user?.warehouseId ?? 'w1',
      departmentId: user?.departmentId ?? 'd2',
      notes: [parsed.data.notes, parsed.data.comment].filter(Boolean).join('\n'),
    });
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Start Inspection</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Select Truck</Text>
        {loadingTrucks ? (
          <SkeletonList count={3} />
        ) : (
          <View style={styles.card}>
            {trucks?.data.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={[styles.truckOption, truckId === t.id && styles.truckOptionActive]}
                onPress={() => setTruckId(t.id)}
              >
                <MaterialCommunityIcons name="truck" size={24} color={truckId === t.id ? Colors.primary : Colors.textTertiary} />
                <View style={styles.truckInfo}>
                  <Text style={[styles.truckNumber, truckId === t.id && { color: Colors.primary }]}>{t.truckNumber}</Text>
                  <Text style={styles.truckLicense}>{t.licensePlate}</Text>
                </View>
                {truckId === t.id && <MaterialCommunityIcons name="check-circle" size={24} color={Colors.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>Initial Notes (Optional)</Text>
        <View style={styles.card}>
          <FormInput label="Notes" value={notes} onChangeText={setNotes} multiline numberOfLines={3} placeholder="Any visible damage before starting?" />
          <CommentField value={comment} onChangeText={setComment} />
        </View>

        <AppButton label="Start Inspection Workflow" onPress={handleSubmit} loading={mutation.isPending} icon="clipboard-play" style={{ marginTop: Spacing.base }} />
        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.base },
  sectionTitle: { ...Typography.titleMedium, color: Colors.textPrimary, marginBottom: Spacing.sm },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.md, ...Shadows.sm, borderWidth: 1, borderColor: Colors.cardBorder, marginBottom: Spacing.lg },
  truckOption: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.outlineVariant, marginBottom: Spacing.sm },
  truckOptionActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySurface },
  truckInfo: { flex: 1 },
  truckNumber: { ...Typography.titleSmall, color: Colors.textPrimary },
  truckLicense: { ...Typography.bodySmall, color: Colors.textSecondary },
});
