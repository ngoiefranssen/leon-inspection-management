import React from 'react';
import { FormInput } from '@/components/forms/FormInput';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
};

export function CommentField({ value, onChangeText }: Props) {
  return (
    <FormInput
      label="Commentaire"
      value={value}
      onChangeText={onChangeText}
      placeholder="Facultatif"
      multiline
      numberOfLines={3}
    />
  );
}
