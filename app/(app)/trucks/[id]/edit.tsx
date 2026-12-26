import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { FormInput, AppButton } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { TruckService } from '@/services/truck.service';
import { useUIStore } from '@/store';
import { SkeletonCard, ErrorState } from '@/components/feedback/States';
import { TRUCK_TYPE_OPTIONS, type TruckStatus, type TruckType } from '@/types';
import { buildTruckReference } from '@/utils/truckReference';
import { editTruckSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';

const STATUSES: TruckStatus[] = ['active', 'inactive', 'in_transit', 'under_inspection', 'maintenance'];

export default function EditTruckScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const { data: truck, isLoading, isError } = useQuery({
    queryKey: ['truck', id],
    queryFn: () => TruckService.getById(id),
    enabled: !!id,
  });

  const [trailerNumber, setTrailerNumber] = useState('');
  const [truckType, setTruckType] = useState<TruckType | ''>('');
  const [status, setStatus] = useState<TruckStatus>('active');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (truck) {
      setTrailerNumber(truck.trailerNumber);
      setTruckType(truck.truckType);
      setStatus(truck.status);
      setComment(truck.comment ?? '');
    }
  }, [truck]);

  const mutation = useMutation({
    mutationFn: TruckService.update.bind(TruckService, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['truck', id] });
      queryClient.invalidateQueries({ queryKey: ['trucks'] });
      queryClient.invalidateQueries({ queryKey: ['truck-history', id] });
      showSnackbar('Truck updated successfully', 'success');
      router.back();
    },
    onError: () => showSnackbar('Failed to update truck', 'error'),
  });

  const handleSubmit = () => {
    if (!truck) return;
    const parsed = validateForm(editTruckSchema, { trailerNumber, truckType, status, comment });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    const truckNumber = buildTruckReference(parsed.data.trailerNumber, truck.registrationDate);
    mutation.mutate({
      truckType: parsed.data.truckType,
      trailerNumber: truckNumber.split('.')[0],
      truckNumber,
      status: parsed.data.status,
      comment: parsed.data.comment,
    });
  };

  if (isLoading) return <View style={styles.root}><SkeletonCard lines={6} /></View>;
  if (isError || !truck) return <ErrorState message="Truck not found" onRetry={() => router.back()} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Go back">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Truck</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <FormInput
            label="Truck Number *"
            value={trailerNumber}
            onChangeText={setTrailerNumber}
            placeholder="7273AV05"
            autoCapitalize="characters"
            leftIcon="truck"
            error={errors.trailerNumber}
          />
          <Text style={[styles.fieldLabel, errors.truckType ? { color: Colors.error } : null]}>Truck type *</Text>
          <View style={styles.typeGroup}>
            {TRUCK_TYPE_OPTIONS.map((option) => {
              const selected = truckType === option.value;
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.typeChip, selected && styles.typeChipActive]}
                  onPress={() => {
                    setTruckType(option.value);
                    setErrors((current) => ({ ...current, truckType: '' }));
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Text style={[styles.typeChipText, selected && styles.typeChipTextActive]}>{option.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {errors.truckType ? <Text style={styles.errorText}>{errors.truckType}</Text> : null}
          <Text style={styles.referenceText}>{buildTruckReference(trailerNumber, truck.registrationDate) || truck.truckNumber}</Text>

          <Text style={styles.fieldLabel}>Status</Text>
          <View style={styles.statusGroup}>
            {STATUSES.map((item) => (
              <TouchableOpacity key={item} style={[styles.statusChip, status === item && styles.statusChipActive]} onPress={() => setStatus(item)}>
                <Text style={[styles.statusChipText, status === item && styles.statusChipTextActive]}>
                  {item.replace('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <CommentField value={comment} onChangeText={setComment} />
        </View>

        <AppButton
          label={mutation.isPending ? 'Saving…' : 'Save Changes'}
          onPress={handleSubmit}
          loading={mutation.isPending}
          icon="content-save"
        />
        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  scroll: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.base },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.base, marginBottom: Spacing.base, ...Shadows.sm, borderWidth: 1, borderColor: Colors.cardBorder },
  fieldLabel: { ...Typography.labelMedium, color: Colors.textSecondary, marginBottom: Spacing.xs },
  referenceText: { ...Typography.titleSmall, color: Colors.primary, marginTop: -Spacing.sm, marginBottom: Spacing.base },
  typeGroup: { flexDirection: 'row', gap: Spacing.xs, marginBottom: Spacing.base },
  typeChip: { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm, borderRadius: Radius.full, backgroundColor: Colors.surfaceVariant, borderWidth: 1, borderColor: Colors.outlineVariant },
  typeChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  typeChipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  typeChipTextActive: { color: Colors.textInverse },
  errorText: { ...Typography.bodySmall, color: Colors.error, marginTop: -Spacing.sm, marginBottom: Spacing.sm },
  statusGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  statusChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: Radius.full, backgroundColor: Colors.surfaceVariant, borderWidth: 1, borderColor: Colors.outlineVariant },
  statusChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  statusChipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  statusChipTextActive: { color: Colors.textInverse },
});
