import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { AppButton } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { TruckPhotoGrids } from '@/components/trucks/TruckPhotoGrids';
import { DAMAGE_GRID_COUNT, DAMAGE_TYPE_OPTIONS, labelForDamageType } from '@/damage/module';
import { presentPhotoGrids } from '@/utils/photoGrids';
import { damageSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';
import type { PhotoGrid } from '@/types/weighbridgeDocumentation.types';
import type { DamageType } from '@/types/damage.types';

export type DamageFormValue = {
  damageType: DamageType;
  comment: string;
  photoGrids: PhotoGrid[];
};

type Props = {
  initialType?: DamageType | '';
  initialComment?: string;
  initialGrids?: PhotoGrid[];
  submitLabel: string;
  pending?: boolean;
  onSubmit: (value: DamageFormValue) => void;
};

export function DamageForm({
  initialType = '',
  initialComment = '',
  initialGrids,
  submitLabel,
  pending,
  onSubmit,
}: Props) {
  const [damageType, setDamageType] = useState<DamageType | ''>(initialType);
  const [comment, setComment] = useState(initialComment);
  const [grids, setGrids] = useState<PhotoGrid[]>(() => presentPhotoGrids(initialGrids, DAMAGE_GRID_COUNT));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = () => {
    const parsed = validateForm(damageSchema, {
      damageType,
      comment,
    });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    onSubmit({
      damageType: parsed.data.damageType,
      comment: parsed.data.comment ?? '',
      photoGrids: grids,
    });
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Text style={[styles.fieldLabel, errors.damageType ? { color: Colors.error } : null]}>
          Type damage *
        </Text>
        <View style={styles.typeGroup}>
          {DAMAGE_TYPE_OPTIONS.map((option) => {
            const selected = damageType === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[styles.typeChip, selected && styles.typeChipActive]}
                onPress={() => {
                  setDamageType(option.value);
                  setErrors((current) => ({ ...current, damageType: '' }));
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={option.label}
              >
                <Text style={[styles.typeChipText, selected && styles.typeChipTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {errors.damageType ? <Text style={styles.errorText}>{errors.damageType}</Text> : null}
        <CommentField value={comment} onChangeText={setComment} />
      </View>

      <Text style={styles.help}>Si la photo est mal prise, appuyez dessus pour la reprendre.</Text>
      <TruckPhotoGrids
        storedGrids={grids}
        minimumCount={DAMAGE_GRID_COUNT}
        addCount={1}
        allowDeleteGrids
        padToMinimum={false}
        identification={damageType ? labelForDamageType(damageType) : undefined}
        onPersist={async (photoGrids) => setGrids(photoGrids)}
      />

      <AppButton
        label={pending ? 'Enregistrement…' : submitLabel}
        onPress={handleSubmit}
        loading={pending}
        icon="content-save"
        style={styles.submitBtn}
      />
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
  typeChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceVariant,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  typeChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  typeChipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  typeChipTextActive: { color: Colors.textInverse },
  errorText: { ...Typography.bodySmall, color: Colors.error, marginTop: -Spacing.sm, marginBottom: Spacing.sm },
  help: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.sm },
  submitBtn: { marginTop: Spacing.base },
});
