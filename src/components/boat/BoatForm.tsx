import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { AppButton, FormInput } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { BOAT_STATUS_OPTIONS } from '@/boat/module';
import { boatSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';
import type { BoatStatus } from '@/types/boat.types';

export type BoatFormValue = {
  bp: string;
  status: BoatStatus;
  comment: string;
};

type Props = {
  initialBp?: string;
  initialStatus?: BoatStatus | '';
  initialComment?: string;
  submitLabel: string;
  pending?: boolean;
  onSubmit: (value: BoatFormValue) => void;
};

export function BoatForm({
  initialBp = '',
  initialStatus = 'in_process',
  initialComment = '',
  submitLabel,
  pending,
  onSubmit,
}: Props) {
  const [bp, setBp] = useState(initialBp);
  const [status, setStatus] = useState<BoatStatus | ''>(initialStatus);
  const [comment, setComment] = useState(initialComment);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = () => {
    const parsed = validateForm(boatSchema, {
      bp,
      status,
      comment,
    });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    onSubmit({
      bp: parsed.data.bp,
      status: parsed.data.status,
      comment: parsed.data.comment ?? '',
    });
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <FormInput
          label="BP *"
          value={bp}
          onChangeText={(value) => {
            setBp(value);
            setErrors((current) => ({ ...current, bp: '' }));
          }}
          placeholder="Ex: BP-001"
          autoCapitalize="characters"
          leftIcon="sail-boat"
          error={errors.bp}
        />

        <Text style={[styles.fieldLabel, errors.status ? { color: Colors.error } : null]}>
          Type *
        </Text>
        <View style={styles.statusGroup}>
          {BOAT_STATUS_OPTIONS.map((option) => {
            const selected = status === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[styles.statusChip, selected && styles.statusChipActive]}
                onPress={() => {
                  setStatus(option.value);
                  setErrors((current) => ({ ...current, status: '' }));
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={option.label}
              >
                <MaterialCommunityIcons
                  name={option.value === 'validated' ? 'check-circle-outline' : 'progress-clock'}
                  size={18}
                  color={selected ? Colors.textInverse : Colors.textSecondary}
                />
                <Text style={[styles.statusChipText, selected && styles.statusChipTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {errors.status ? <Text style={styles.errorText}>{errors.status}</Text> : null}

        <CommentField value={comment} onChangeText={setComment} />
      </View>

      <AppButton
        label={pending ? 'Enregistrement…' : submitLabel}
        onPress={handleSubmit}
        loading={pending}
        icon="content-save"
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
  statusGroup: { flexDirection: 'row', gap: Spacing.xs, marginBottom: Spacing.base },
  statusChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceVariant,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  statusChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  statusChipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  statusChipTextActive: { color: Colors.textInverse },
  errorText: { ...Typography.bodySmall, color: Colors.error, marginTop: -Spacing.sm, marginBottom: Spacing.sm },
});
