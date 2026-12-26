import React, { useState } from 'react';
import {
  Image, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { AppButton, FormInput } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { TruckPhotoGrids } from '@/components/trucks/TruckPhotoGrids';
import { useUIStore } from '@/store';
import { presentPhotoGrids } from '@/utils/photoGrids';
import { loadingRegistrationSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';
import type { PhotoGrid } from '@/types/weighbridgeDocumentation.types';

const LOADING_GRID_COUNT = 2;

export type LoadingRegistrationValue = {
  klot: string;
  trailerNumber: string;
  truckPhoto: string;
  photoGrids: PhotoGrid[];
  comment: string;
};

type Props = {
  initialKlot?: string;
  initialTruckNumber?: string;
  initialPhoto?: string;
  initialComment?: string;
  initialGrids?: PhotoGrid[];
  submitLabel: string;
  pendingLabel?: string;
  pending?: boolean;
  onSubmit: (value: LoadingRegistrationValue) => void;
};

export function LoadingRegistrationForm({
  initialKlot = '',
  initialTruckNumber = '',
  initialPhoto = '',
  initialComment = '',
  initialGrids,
  submitLabel,
  pendingLabel = 'Enregistrement…',
  pending = false,
  onSubmit,
}: Props) {
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [klot, setKlot] = useState(initialKlot);
  const [trailerNumber, setTrailerNumber] = useState(initialTruckNumber);
  const [truckPhoto, setTruckPhoto] = useState(initialPhoto);
  const [comment, setComment] = useState(initialComment);
  const [photoGrids, setPhotoGrids] = useState<PhotoGrid[]>(() => (
    initialGrids?.length ? initialGrids : presentPhotoGrids(undefined, LOADING_GRID_COUNT)
  ));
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
          ? 'Autorisez l’appareil photo pour photographier le truck'
          : 'Autorisez la galerie pour choisir la photo du truck',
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

  const handleSubmit = () => {
    const parsed = validateForm(loadingRegistrationSchema, { klot, trailerNumber, truckPhoto, comment });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    onSubmit({
      klot: parsed.data.klot.toUpperCase(),
      trailerNumber: parsed.data.trailerNumber,
      truckPhoto: parsed.data.truckPhoto,
      photoGrids,
      comment: parsed.data.comment,
    });
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <FormInput
          label="KLOT *"
          value={klot}
          onChangeText={(value) => {
            setKlot(value);
            setErrors((current) => ({ ...current, klot: '' }));
          }}
          placeholder="KLOT001"
          autoCapitalize="characters"
          leftIcon="barcode"
          error={errors.klot}
        />
        <FormInput
          label="Truck Number *"
          value={trailerNumber}
          onChangeText={(value) => {
            setTrailerNumber(value);
            setErrors((current) => ({ ...current, trailerNumber: '' }));
          }}
          placeholder="7273AV05"
          autoCapitalize="characters"
          leftIcon="truck"
          error={errors.trailerNumber}
        />
        <Text style={[styles.fieldLabel, errors.truckPhoto ? { color: Colors.error } : null]}>Photo du truck *</Text>
        {truckPhoto ? (
          <View style={styles.photoPreviewBox}>
            <Image source={{ uri: truckPhoto }} style={styles.photoPreview} resizeMode="cover" />
            <TouchableOpacity style={styles.photoAction} onPress={() => setPhotoSheet(true)} accessibilityRole="button" accessibilityLabel="Remplacer la photo du truck">
              <MaterialCommunityIcons name="camera-retake" size={18} color={Colors.textInverse} />
              <Text style={styles.photoActionText}>Remplacer</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.photoPlaceholder} onPress={() => setPhotoSheet(true)} accessibilityRole="button" accessibilityLabel="Ajouter la photo du truck">
            <MaterialCommunityIcons name="camera-plus-outline" size={32} color={Colors.primary} />
            <Text style={styles.photoText}>Photo ou galerie</Text>
          </TouchableOpacity>
        )}
        {errors.truckPhoto ? <Text style={styles.photoError}>{errors.truckPhoto}</Text> : null}
      </View>

      <TruckPhotoGrids
        storedGrids={photoGrids}
        minimumCount={LOADING_GRID_COUNT}
        addCount={2}
        allowDeleteGrids
        padToMinimum={false}
        identification={trailerNumber.trim() || undefined}
        onPersist={(grids) => setPhotoGrids(grids)}
      />

      <View style={styles.card}>
        <CommentField value={comment} onChangeText={setComment} />
      </View>

      <AppButton label={pending ? pendingLabel : submitLabel} onPress={handleSubmit} loading={pending} icon="content-save-outline" />

      <Modal visible={photoSheet} transparent animationType="fade" onRequestClose={() => setPhotoSheet(false)}>
        <View style={styles.sheetBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setPhotoSheet(false)} accessibilityLabel="Fermer" />
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Photo du truck</Text>
            <Text style={styles.sheetBody}>Photographiez le truck ou choisissez une image dans la galerie.</Text>
            <TouchableOpacity style={styles.sheetAction} onPress={() => { void pickTruckPhoto('camera'); }} accessibilityRole="button">
              <MaterialCommunityIcons name="camera-outline" size={20} color={Colors.primary} />
              <Text style={styles.sheetActionText}>Appareil photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sheetAction} onPress={() => { void pickTruckPhoto('library'); }} accessibilityRole="button">
              <MaterialCommunityIcons name="image-outline" size={20} color={Colors.primary} />
              <Text style={styles.sheetActionText}>Galerie</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sheetCancel} onPress={() => setPhotoSheet(false)} accessibilityRole="button">
              <Text style={styles.sheetCancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.base, paddingBottom: 120 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    padding: Spacing.base,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: Spacing.base,
  },
  fieldLabel: { ...Typography.labelMedium, color: Colors.textSecondary, marginBottom: Spacing.xs },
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
