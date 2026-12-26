import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Image, Modal, Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { FormInput, AppButton } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { TruckService } from '@/services/truck.service';
import { useAuthStore, useUIStore } from '@/store';
import { buildTruckReference } from '@/utils/truckReference';
import { TRUCK_TYPE_OPTIONS, type TruckType } from '@/types';
import { createTruckSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';

export default function CreateTruckScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const [trailerNumber, setTrailerNumber] = useState('');
  const [truckType, setTruckType] = useState<TruckType | ''>('');
  const [truckPhoto, setTruckPhoto] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [photoSheet, setPhotoSheet] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pickTruckPhoto = async (source: 'camera' | 'library') => {
    setPhotoSheet(false);
    const permission = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showSnackbar(
        source === 'camera'
          ? 'Allow the camera to photograph the truck'
          : 'Allow the gallery to choose a truck photo',
        'error',
      );
      return;
    }
    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.6 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (!result.canceled && result.assets[0]) {
      setTruckPhoto(result.assets[0].uri);
      setErrors((current) => ({ ...current, truckPhoto: '' }));
    }
  };

  const mutation = useMutation({
    mutationFn: TruckService.create,
    onSuccess: (truck) => {
      queryClient.invalidateQueries({ queryKey: ['trucks'] });
      showSnackbar(truck.truckNumber, 'success');
      router.replace(`/(app)/trucks/${truck.id}` as any);
    },
    onError: () => showSnackbar('Failed to register truck', 'error'),
  });

  const handleSubmit = () => {
    const parsed = validateForm(createTruckSchema, { trailerNumber, truckType, truckPhoto, comment });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    const registeredAt = new Date();
    const truckNumber = buildTruckReference(parsed.data.trailerNumber, registeredAt);
    mutation.mutate({
      truckType: parsed.data.truckType,
      truckPhoto: {
        id: `photo-${Date.now()}`,
        uri: parsed.data.truckPhoto,
        name: 'truck-photo.jpg',
        uploadedAt: registeredAt.toISOString(),
      },
      truckNumber,
      trailerNumber: truckNumber.split('.')[0],
      licensePlate: '',
      operatorId: user?.id ?? 'u3',
      operatorName: `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim(),
      warehouseId: user?.warehouseId ?? '',
      warehouseName: user?.warehouseName ?? '',
      departmentId: user?.departmentId ?? '',
      departmentName: user?.departmentName ?? '',
      countryId: user?.countryId ?? '',
      countryName: 'DRC',
      registrationDate: registeredAt.toISOString(),
      comment: parsed.data.comment,
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Go back">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Register Truck</Text>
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
                  accessibilityLabel={option.label}
                >
                  <Text style={[styles.typeChipText, selected && styles.typeChipTextActive]}>{option.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {errors.truckType ? <Text style={styles.errorText}>{errors.truckType}</Text> : null}
          <Text style={[styles.fieldLabel, errors.truckPhoto ? { color: Colors.error } : null]}>Truck photo *</Text>
          {truckPhoto ? (
            <View style={styles.photoPreviewBox}>
              <Image source={{ uri: truckPhoto }} style={styles.photoPreview} resizeMode="cover" />
              <TouchableOpacity style={styles.photoAction} onPress={() => setPhotoSheet(true)} accessibilityRole="button" accessibilityLabel="Replace truck photo">
                <MaterialCommunityIcons name="camera-retake" size={18} color={Colors.textInverse} />
                <Text style={styles.photoActionText}>Replace</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.photoPlaceholder} onPress={() => setPhotoSheet(true)} accessibilityRole="button" accessibilityLabel="Add truck photo">
              <MaterialCommunityIcons name="camera-plus-outline" size={32} color={Colors.primary} />
              <Text style={styles.photoText}>Add a truck photo</Text>
            </TouchableOpacity>
          )}
          {errors.truckPhoto ? <Text style={styles.photoError}>{errors.truckPhoto}</Text> : null}
          <CommentField value={comment} onChangeText={setComment} />
        </View>
        <AppButton
          label={mutation.isPending ? 'Registering…' : 'Register Truck'}
          onPress={handleSubmit}
          loading={mutation.isPending}
          icon="truck-plus"
        />
      </ScrollView>

      <Modal visible={photoSheet} transparent animationType="fade" onRequestClose={() => setPhotoSheet(false)}>
        <View style={styles.sheetBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setPhotoSheet(false)} accessibilityLabel="Close" />
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Truck photo</Text>
            <Text style={styles.sheetBody}>Photograph the truck or choose an existing picture.</Text>
            <TouchableOpacity style={styles.sheetAction} onPress={() => { void pickTruckPhoto('camera'); }} accessibilityRole="button">
              <MaterialCommunityIcons name="camera-outline" size={20} color={Colors.primary} />
              <Text style={styles.sheetActionText}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sheetAction} onPress={() => { void pickTruckPhoto('library'); }} accessibilityRole="button">
              <MaterialCommunityIcons name="image-outline" size={20} color={Colors.primary} />
              <Text style={styles.sheetActionText}>Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sheetCancel} onPress={() => setPhotoSheet(false)} accessibilityRole="button">
              <Text style={styles.sheetCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 52, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  scroll: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.base },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.base, ...Shadows.card, borderWidth: 1, borderColor: Colors.cardBorder, marginBottom: Spacing.base },
  fieldLabel: { ...Typography.labelMedium, color: Colors.textSecondary, marginBottom: Spacing.xs },
  typeGroup: { flexDirection: 'row', gap: Spacing.xs, marginBottom: Spacing.base },
  typeChip: { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm, borderRadius: Radius.full, backgroundColor: Colors.surfaceVariant, borderWidth: 1, borderColor: Colors.outlineVariant },
  typeChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  typeChipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  typeChipTextActive: { color: Colors.textInverse },
  errorText: { ...Typography.bodySmall, color: Colors.error, marginTop: -Spacing.sm, marginBottom: Spacing.sm },
  photoPlaceholder: {
    height: 140,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  photoText: { ...Typography.bodyMedium, color: Colors.primary },
  photoPreviewBox: { height: 180, borderRadius: Radius.md, overflow: 'hidden', marginBottom: Spacing.sm },
  photoPreview: { width: '100%', height: '100%' },
  photoAction: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: 'rgba(13,13,43,0.7)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  photoActionText: { ...Typography.labelSmall, color: Colors.textInverse },
  photoError: { ...Typography.bodySmall, color: Colors.error, marginBottom: Spacing.sm },
  sheetBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(13,13,43,0.45)' },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.bottomSheet,
    borderTopRightRadius: Radius.bottomSheet,
    padding: Spacing.xl,
    paddingBottom: Spacing['3xl'],
  },
  sheetTitle: { ...Typography.titleMedium, color: Colors.textPrimary },
  sheetBody: { ...Typography.bodyMedium, color: Colors.textSecondary, marginTop: Spacing.xs, marginBottom: Spacing.lg },
  sheetAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  sheetActionText: { ...Typography.bodyLarge, color: Colors.textPrimary },
  sheetCancel: { alignItems: 'center', marginTop: Spacing.md, paddingVertical: Spacing.sm },
  sheetCancelText: { ...Typography.labelLarge, color: Colors.textSecondary },
});
