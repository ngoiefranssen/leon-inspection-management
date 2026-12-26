import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { AppButton, FormInput } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { TruckPhotoGrids } from '@/components/trucks/TruckPhotoGrids';
import { SAMPLING_GRID_COUNT, SAMPLING_TYPE_OPTIONS } from '@/sampling/module';
import { presentPhotoGrids } from '@/utils/photoGrids';
import { samplingSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';
import type { PhotoGrid } from '@/types/weighbridgeDocumentation.types';
import type { SamplingType } from '@/types/sampling.types';

export type SamplingFormValue = {
  samplingType: SamplingType;
  boatName: string;
  totalWeight: number;
  comment: string;
  photoGrids: PhotoGrid[];
};

type Props = {
  initialType?: SamplingType | '';
  initialBoatName?: string;
  initialWeight?: string;
  initialComment?: string;
  initialGrids?: PhotoGrid[];
  submitLabel: string;
  pending?: boolean;
  onSubmit: (value: SamplingFormValue) => void;
};

export function SamplingForm({
  initialType = '',
  initialBoatName = '',
  initialWeight = '',
  initialComment = '',
  initialGrids,
  submitLabel,
  pending,
  onSubmit,
}: Props) {
  const [samplingType, setSamplingType] = useState<SamplingType | ''>(initialType);
  const [boatName, setBoatName] = useState(initialBoatName);
  const [totalWeight, setTotalWeight] = useState(initialWeight);
  const [comment, setComment] = useState(initialComment);
  const [grids, setGrids] = useState<PhotoGrid[]>(() => presentPhotoGrids(initialGrids, SAMPLING_GRID_COUNT));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = () => {
    const parsed = validateForm(samplingSchema, {
      samplingType,
      boatName,
      totalWeight,
      photoUris: grids.map((grid) => grid.photo?.uri ?? ''),
      comment,
    });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    onSubmit({
      samplingType: parsed.data.samplingType,
      boatName: parsed.data.boatName,
      totalWeight: Number(parsed.data.totalWeight.replace(',', '.')),
      comment: parsed.data.comment,
      photoGrids: grids,
    });
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Text style={[styles.fieldLabel, errors.samplingType ? { color: Colors.error } : null]}>Type sampling *</Text>
        <View style={styles.typeGroup}>
          {SAMPLING_TYPE_OPTIONS.map((option) => {
            const selected = samplingType === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[styles.typeChip, selected && styles.typeChipActive]}
                onPress={() => {
                  setSamplingType(option.value);
                  setErrors((current) => ({ ...current, samplingType: '' }));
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
        {errors.samplingType ? <Text style={styles.errorText}>{errors.samplingType}</Text> : null}
        <FormInput
          label="Name Boat *"
          value={boatName}
          onChangeText={setBoatName}
          placeholder="Nom du bateau"
          leftIcon="ferry"
          error={errors.boatName}
        />
        <FormInput
          label="Poids total Sampling *"
          value={totalWeight}
          onChangeText={setTotalWeight}
          placeholder="0"
          keyboardType="numeric"
          leftIcon="weight-kilogram"
          error={errors.totalWeight}
        />
        <Text style={styles.help}>Si la photo est mal prise, appuyez dessus pour la reprendre.</Text>
        {errors.photoUris ? <Text style={styles.photoError}>{errors.photoUris}</Text> : null}
        <TruckPhotoGrids
          storedGrids={grids}
          minimumCount={SAMPLING_GRID_COUNT}
          allowDeleteGrids
          identification={boatName.trim() || undefined}
          onPersist={async (photoGrids) => {
            setGrids(photoGrids);
            setErrors((current) => ({ ...current, photoUris: '' }));
          }}
        />
        <CommentField value={comment} onChangeText={setComment} />
      </View>
      <AppButton label={pending ? 'Enregistrement…' : submitLabel} onPress={handleSubmit} loading={pending} icon="content-save" />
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
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    ...Shadows.card,
  },
  fieldLabel: { ...Typography.labelMedium, color: Colors.textSecondary, marginBottom: Spacing.xs },
  typeGroup: { flexDirection: 'row', gap: Spacing.xs, marginBottom: Spacing.base },
  typeChip: { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm, borderRadius: Radius.full, backgroundColor: Colors.surfaceVariant, borderWidth: 1, borderColor: Colors.outlineVariant },
  typeChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  typeChipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  typeChipTextActive: { color: Colors.textInverse },
  errorText: { ...Typography.bodySmall, color: Colors.error, marginTop: -Spacing.sm, marginBottom: Spacing.sm },
  help: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.sm },
  photoError: { ...Typography.bodySmall, color: Colors.error, marginBottom: Spacing.sm },
});
