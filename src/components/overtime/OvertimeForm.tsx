import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Spacing } from '@/theme';
import { AppButton, FormInput } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { overtimeSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';

export type OvertimeFormValue = {
  hours: number;
  comment: string;
};

type Props = {
  onSubmit: (value: OvertimeFormValue) => void;
};

export function OvertimeForm({ onSubmit }: Props) {
  const [hours, setHours] = useState('');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = () => {
    const parsed = validateForm(overtimeSchema, { hours, comment });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    onSubmit({
      hours: parsed.data.hours,
      comment: parsed.data.comment,
    });
    setHours('');
    setComment('');
  };

  return (
    <View style={styles.card}>
      <FormInput
        label="Nombre d’heures *"
        value={hours}
        onChangeText={(value) => {
          setHours(value);
          setErrors((current) => ({ ...current, hours: '' }));
        }}
        placeholder="Ex: 2 ou 1,5"
        keyboardType="numeric"
        leftIcon="clock-outline"
        error={errors.hours}
      />
      <CommentField
        value={comment}
        onChangeText={(value) => {
          setComment(value);
          setErrors((current) => ({ ...current, comment: '' }));
        }}
      />
      <AppButton label="Enregistrer" onPress={handleSubmit} icon="content-save-outline" />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
  },
});
