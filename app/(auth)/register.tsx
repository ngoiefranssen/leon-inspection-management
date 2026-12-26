import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Image, Alert, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { FormInput, AppButton } from '@/components/forms/FormInput';
import { AuthService } from '@/services/auth.service';
import { registerSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';
import { useAuthStore, useUIStore } from '@/store';
import {
  GENDER_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  type Gender,
  type MaritalStatus,
} from '@/types';

function FormDropdown<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  placeholder,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T | '';
  onChange: (value: T) => void;
  error?: string;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  const borderColor = error ? Colors.error : open ? Colors.primary : Colors.outline;

  return (
    <View style={styles.fieldBlock}>
      <Text style={[styles.fieldLabel, error ? { color: Colors.error } : null]}>{label}</Text>
      <TouchableOpacity
        style={[styles.dropdown, { borderColor }]}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <Text style={[styles.dropdownValue, !selected && styles.dropdownPlaceholder]} numberOfLines={1}>
          {selected?.label ?? placeholder}
        </Text>
        <MaterialCommunityIcons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.textTertiary} />
      </TouchableOpacity>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.dropdownBackdrop}>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} accessibilityLabel="Fermer" />
          <View style={styles.dropdownMenu}>
            <Text style={styles.dropdownMenuTitle}>{label}</Text>
            {options.map((option) => {
              const isSelected = value === option.value;
              return (
                <TouchableOpacity
                  key={option.value}
                  style={styles.dropdownOption}
                  onPress={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: isSelected }}
                >
                  <Text style={[styles.dropdownOptionText, isSelected && styles.dropdownOptionTextActive]}>{option.label}</Text>
                  {isSelected ? <MaterialCommunityIcons name="check" size={18} color={Colors.primary} /> : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function RegisterScreen() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [maritalStatus, setMaritalStatus] = useState<MaritalStatus | ''>('');
  const [identityCardNumber, setIdentityCardNumber] = useState('');
  const [identityCardImage, setIdentityCardImage] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const attachIdentityCard = async (source: 'camera' | 'library') => {
    const permission = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showSnackbar(
        source === 'camera'
          ? 'Autorisez la caméra pour photographier la carte'
          : 'Autorisez la galerie pour choisir la carte',
        'error',
      );
      return;
    }
    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.6 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (!result.canceled && result.assets[0]) {
      setIdentityCardImage(result.assets[0].uri);
      setErrors((current) => ({ ...current, identityCardImage: '' }));
    }
  };

  const promptIdentityCard = () => {
    Alert.alert('Carte d\'identité', 'Photographiez ou importez la carte à jour.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Appareil photo', onPress: () => { void attachIdentityCard('camera'); } },
      { text: 'Galerie', onPress: () => { void attachIdentityCard('library'); } },
    ]);
  };

  const handleRegister = async () => {
    const parsed = validateForm(registerSchema, {
      firstName,
      lastName,
      email,
      gender,
      maritalStatus,
      identityCardNumber,
      identityCardImage,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const { user, token } = await AuthService.register({
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        email: parsed.data.email,
        phone,
        password: parsed.data.password,
        confirmPassword: parsed.data.confirmPassword,
        gender: parsed.data.gender,
        maritalStatus: parsed.data.maritalStatus,
        identityCardNumber: parsed.data.identityCardNumber,
        identityCardImage: parsed.data.identityCardImage,
        identityCardUpdatedAt: new Date().toISOString(),
        roleId: 'r3',
      });
      setUser(user, token);
      router.replace('/(app)/dashboard');
    } catch (e: any) {
      showSnackbar(e.message ?? 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={Colors.gradientDark} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Go back">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <Text style={styles.heading}>Create Account</Text>
          <Text style={styles.subheading}>Join HH WMS to manage your warehouse operations</Text>

          <View style={styles.card}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <FormInput label="First Name" value={firstName} onChangeText={setFirstName} placeholder="Jean" error={errors.firstName} />
              </View>
              <View style={{ flex: 1 }}>
                <FormInput label="Last Name" value={lastName} onChangeText={setLastName} placeholder="Mutombo" error={errors.lastName} />
              </View>
            </View>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <FormInput label="Email" value={email} onChangeText={setEmail} placeholder="you@hhwms.cd" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
              </View>
              <View style={{ flex: 1 }}>
                <FormInput label="Phone (optional)" value={phone} onChangeText={setPhone} placeholder="+243 970 000 000" keyboardType="phone-pad" />
              </View>
            </View>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <FormDropdown label="Genre" options={GENDER_OPTIONS} value={gender} onChange={setGender} error={errors.gender} placeholder="Genre" />
              </View>
              <View style={{ flex: 1 }}>
                <FormDropdown label="État civil" options={MARITAL_STATUS_OPTIONS} value={maritalStatus} onChange={setMaritalStatus} error={errors.maritalStatus} placeholder="État civil" />
              </View>
            </View>
            <FormInput
              label="N° carte d'identité"
              value={identityCardNumber}
              onChangeText={setIdentityCardNumber}
              placeholder="123456789"
              keyboardType="numeric"
              leftIcon="card-account-details-outline"
              error={errors.identityCardNumber}
            />
            <View style={styles.fieldBlock}>
              <Text style={[styles.fieldLabel, errors.identityCardImage ? { color: Colors.error } : null]}>Photo de la carte d'identité</Text>
              {identityCardImage ? (
                <View style={styles.photoPreviewBox}>
                  <Image source={{ uri: identityCardImage }} style={styles.photoPreview} />
                  <TouchableOpacity style={styles.photoAction} onPress={promptIdentityCard} accessibilityRole="button" accessibilityLabel="Mettre à jour la carte d'identité">
                    <MaterialCommunityIcons name="camera-retake" size={18} color={Colors.textInverse} />
                    <Text style={styles.photoActionText}>Mettre à jour</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={styles.photoPlaceholder} onPress={promptIdentityCard} accessibilityRole="button" accessibilityLabel="Ajouter la photo de la carte d'identité">
                  <MaterialCommunityIcons name="card-account-details-outline" size={32} color={Colors.primary} />
                  <Text style={styles.photoText}>Ajouter la carte à jour</Text>
                </TouchableOpacity>
              )}
              {errors.identityCardImage ? <Text style={styles.errorText}>{errors.identityCardImage}</Text> : null}
            </View>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <FormInput label="Password" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'} onRightIconPress={() => setShowPassword(!showPassword)} error={errors.password} />
              </View>
              <View style={{ flex: 1 }}>
                <FormInput label="Confirm Password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showPassword} error={errors.confirmPassword} />
              </View>
            </View>
            <AppButton label={loading ? 'Creating account…' : 'Create Account'} onPress={handleRegister} loading={loading} icon="account-plus" style={{ marginTop: Spacing.sm }} />
          </View>

          <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={{ alignItems: 'center', marginTop: Spacing.xl }}>
            <Text style={{ ...Typography.bodyMedium, color: 'rgba(255,255,255,0.7)' }}>
              Already have an account? <Text style={{ color: Colors.secondaryLight, fontWeight: '600' }}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: Spacing.base, paddingTop: Spacing['3xl'] },
  backBtn: { marginBottom: Spacing.xl },
  heading: { ...Typography.headlineMedium, color: Colors.textInverse, marginBottom: Spacing.xs },
  subheading: { ...Typography.bodyMedium, color: 'rgba(255,255,255,0.7)', marginBottom: Spacing.xl },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.modal, padding: Spacing.xl, ...Shadows.xl },
  row: { flexDirection: 'row', gap: Spacing.sm },
  fieldBlock: { marginBottom: Spacing.base },
  fieldLabel: { ...Typography.labelMedium, color: Colors.textSecondary, marginBottom: Spacing.xs },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: Radius.input,
    backgroundColor: Colors.surface,
    minHeight: 52,
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
    ...Shadows.xs,
  },
  dropdownValue: { ...Typography.bodyMedium, color: Colors.textPrimary, flex: 1 },
  dropdownPlaceholder: { color: Colors.textDisabled },
  dropdownBackdrop: { flex: 1, justifyContent: 'center', padding: Spacing.xl, backgroundColor: 'rgba(0,0,0,0.45)' },
  dropdownMenu: { backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.base, ...Shadows.xl },
  dropdownMenuTitle: { ...Typography.titleSmall, color: Colors.textPrimary, marginBottom: Spacing.sm },
  dropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  dropdownOptionText: { ...Typography.bodyMedium, color: Colors.textPrimary, flex: 1 },
  dropdownOptionTextActive: { color: Colors.primary, fontWeight: '600' },
  errorText: { ...Typography.labelSmall, color: Colors.error, marginTop: 4 },
  photoPlaceholder: {
    height: 120,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    gap: Spacing.xs,
  },
  photoText: { ...Typography.bodyMedium, color: Colors.primary },
  photoPreviewBox: { height: 180, borderRadius: Radius.md, overflow: 'hidden' },
  photoPreview: { width: '100%', height: '100%', resizeMode: 'cover' },
  photoAction: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  photoActionText: { ...Typography.labelSmall, color: Colors.textInverse },
});
