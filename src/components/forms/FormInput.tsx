import React from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ViewStyle, TextStyle, Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';

// ─── FormInput ───────────────────────────────────────────────────────────────
type FormInputProps = {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  error?: string;
  secureTextEntry?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  editable?: boolean;
  style?: ViewStyle;
};

export const FormInput: React.FC<FormInputProps> = ({
  label, value, onChangeText, placeholder, error, secureTextEntry,
  multiline, numberOfLines, keyboardType = 'default', autoCapitalize = 'sentences',
  leftIcon, rightIcon, onRightIconPress, editable = true, style,
}) => {
  const [focused, setFocused] = React.useState(false);
  const borderColor = error ? Colors.error : focused ? Colors.primary : Colors.outline;

  return (
    <View style={[styles.fieldContainer, style]}>
      <Text style={[styles.label, error ? { color: Colors.error } : {}]}>{label}</Text>
      <View style={[styles.inputWrapper, { borderColor }, !editable && styles.disabled]}>
        {leftIcon && (
          <MaterialCommunityIcons name={leftIcon as any} size={20} color={focused ? Colors.primary : Colors.textTertiary} style={styles.leftIcon} />
        )}
        <TextInput
          style={[styles.input, leftIcon && styles.inputWithLeft, rightIcon && styles.inputWithRight, multiline && { height: (numberOfLines ?? 3) * 24 }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textDisabled}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          numberOfLines={numberOfLines}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} style={styles.rightIconBtn}>
            <MaterialCommunityIcons name={rightIcon as any} size={20} color={Colors.textTertiary} />
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

// ─── PrimaryButton ────────────────────────────────────────────────────────────
type ButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  style?: ViewStyle;
  fullWidth?: boolean;
};

export const AppButton: React.FC<ButtonProps> = ({
  label, onPress, loading, disabled, icon, variant = 'primary', style, fullWidth = true,
}) => {
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isDanger = variant === 'danger';

  const bgColor = isDanger ? Colors.error : isPrimary ? Colors.primary : Colors.transparent;
  const borderColor = isSecondary ? Colors.primary : isDanger ? Colors.error : Colors.transparent;
  const textColor = isPrimary || isDanger ? Colors.textInverse : Colors.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.button,
        { backgroundColor: bgColor, borderColor, borderWidth: isSecondary ? 1.5 : 0 },
        !fullWidth && { alignSelf: 'flex-start', paddingHorizontal: Spacing.lg },
        (disabled || loading) && styles.buttonDisabled,
        style,
      ]}
    >
      {loading ? (
        <Text style={[styles.buttonText, { color: textColor }]}>Loading...</Text>
      ) : (
        <>
          {icon && <MaterialCommunityIcons name={icon as any} size={18} color={textColor} />}
          <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // FormInput
  fieldContainer: { marginBottom: Spacing.base },
  label: { ...Typography.labelMedium, color: Colors.textSecondary, marginBottom: Spacing.xs },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: Radius.input,
    backgroundColor: Colors.surface,
    minHeight: 52,
    ...Shadows.xs,
  },
  disabled: { backgroundColor: Colors.surfaceVariant, opacity: 0.7 },
  input: {
    flex: 1,
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.base,
    paddingVertical: Platform.OS === 'ios' ? Spacing.md : Spacing.sm,
  },
  inputWithLeft: { paddingLeft: Spacing.xs },
  inputWithRight: { paddingRight: Spacing.xs },
  leftIcon: { marginLeft: Spacing.md },
  rightIconBtn: { padding: Spacing.sm, marginRight: Spacing.xs },
  errorText: { ...Typography.labelSmall, color: Colors.error, marginTop: 4 },

  // Button
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    height: 52,
    borderRadius: Radius.button,
    ...Shadows.sm,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { ...Typography.labelLarge },
});
