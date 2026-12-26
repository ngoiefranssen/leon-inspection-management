import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { FormInput, AppButton } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { WeighbridgeService } from '@/services/weighbridge.service';
import { TruckService } from '@/services/truck.service';
import { useAuthStore, useUIStore } from '@/store';
import { SkeletonList } from '@/components/feedback/States';
import { createWeighbridgeSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';

export default function CreateWeighbridgeScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const [truckId, setTruckId] = useState('');
  const [grossWeight, setGrossWeight] = useState('');
  const [tareWeight, setTareWeight] = useState('');
  const [notes, setNotes] = useState('');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: trucks, isLoading: loadingTrucks } = useQuery({
    queryKey: ['trucks', 'active'],
    queryFn: () => TruckService.getAll({ status: 'active' }),
  });

  const mutation = useMutation({
    mutationFn: WeighbridgeService.create,
    onSuccess: (entry) => {
      queryClient.invalidateQueries({ queryKey: ['weighbridge'] });
      showSnackbar('Weighbridge entry recorded', 'success');
      router.replace(`/(app)/weighbridge/${entry.id}` as any);
    },
    onError: () => showSnackbar('Failed to record weighbridge', 'error'),
  });

  const netWeight = (Number(grossWeight) || 0) - (Number(tareWeight) || 0);

  const handleSubmit = () => {
    const parsed = validateForm(createWeighbridgeSchema, { truck: truckId, grossWeight, tareWeight, comment });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    mutation.mutate({
      truckId: parsed.data.truck,
      warehouseId: user?.warehouseId ?? 'w1',
      grossWeight: Number(parsed.data.grossWeight),
      tareWeight: Number(parsed.data.tareWeight),
      unit: 'kg',
      notes: [notes, parsed.data.comment].filter(Boolean).join('\n'),
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.root}>
        <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => router.back()} accessibilityRole="button">
              <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>New Weighbridge Entry</Text>
            <View style={{ width: 24 }} />
          </View>
        </LinearGradient>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          
          <Text style={styles.sectionTitle}>1. Select Truck</Text>
          {loadingTrucks ? (
            <SkeletonList count={3} />
          ) : (
            <View style={[styles.card, errors.truck && { borderColor: Colors.error }]}>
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
              {errors.truck && <Text style={styles.errorText}>{errors.truck}</Text>}
            </View>
          )}

          <Text style={styles.sectionTitle}>2. Capture Weights (kg)</Text>
          <View style={styles.card}>
            <FormInput
              label="Gross Weight (Loaded) *"
              value={grossWeight}
              onChangeText={setGrossWeight}
              keyboardType="numeric"
              placeholder="e.g. 42500"
              rightIcon="weight"
              error={errors.grossWeight}
            />
            <FormInput
              label="Tare Weight (Empty) *"
              value={tareWeight}
              onChangeText={setTareWeight}
              keyboardType="numeric"
              placeholder="e.g. 14200"
              rightIcon="weight"
              error={errors.tareWeight}
            />
            
            {/* Auto Net Calculation UI */}
            <View style={styles.netBox}>
              <Text style={styles.netLabel}>Calculated Net Weight:</Text>
              <Text style={[styles.netValue, netWeight < 0 && { color: Colors.error }]}>
                {netWeight > 0 ? netWeight.toLocaleString() : 0} kg
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>3. Details</Text>
          <View style={styles.card}>
            <FormInput label="Notes (optional)" value={notes} onChangeText={setNotes} multiline numberOfLines={3} placeholder="Cargo description, driver info..." />
            <CommentField value={comment} onChangeText={setComment} />
          </View>

          <AppButton label="Save Entry" onPress={handleSubmit} loading={mutation.isPending} icon="content-save" style={{ marginTop: Spacing.sm }} />
          <View style={{ height: Spacing['3xl'] }} />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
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
  errorText: { ...Typography.labelSmall, color: Colors.error, marginTop: 4 },
  netBox: { backgroundColor: Colors.primarySurface, padding: Spacing.md, borderRadius: Radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.sm },
  netLabel: { ...Typography.labelMedium, color: Colors.primary },
  netValue: { ...Typography.headlineSmall, color: Colors.primary },
});
