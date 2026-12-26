import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { FormInput, AppButton } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { AuthService } from '@/services/auth.service';
import { useUIStore } from '@/store';
import { forgotPasswordSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    const parsed = validateForm(forgotPasswordSchema, { email, comment });
    if (!parsed.success) {
      setError(parsed.errors.email ?? parsed.message);
      return;
    }
    setError('');
    setLoading(true);
    try {
      await AuthService.forgotPassword(parsed.data.email);
      setSent(true);
    } catch (e: any) {
      showSnackbar(e.message ?? 'Request failed', 'error');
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

          <View style={styles.iconBox}>
            <MaterialCommunityIcons name="lock-reset" size={40} color={Colors.primaryLight} />
          </View>
          <Text style={styles.heading}>Reset Password</Text>
          <Text style={styles.subheading}>Enter your email and we'll send you reset instructions</Text>

          {sent ? (
            <View style={styles.card}>
              <View style={styles.successBox}>
                <MaterialCommunityIcons name="email-check" size={48} color={Colors.success} />
                <Text style={styles.successTitle}>Email Sent!</Text>
                <Text style={styles.successText}>Check your inbox for password reset instructions. It may take a few minutes.</Text>
              </View>
              <AppButton label="Back to Login" onPress={() => router.replace('/(auth)/login')} icon="arrow-left" />
            </View>
          ) : (
            <View style={styles.card}>
              <FormInput
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                placeholder="you@hhwms.cd"
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon="email-outline"
                error={error}
              />
              <CommentField value={comment} onChangeText={setComment} />
              <AppButton
                label={loading ? 'Sending…' : 'Send Reset Link'}
                onPress={handleSubmit}
                loading={loading}
                icon="send"
                style={{ marginTop: Spacing.sm }}
              />
              <TouchableOpacity onPress={() => router.back()} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: Spacing.base, paddingTop: Spacing['3xl'] },
  backBtn: { marginBottom: Spacing.xl },
  iconBox: { alignSelf: 'center', marginBottom: Spacing.base },
  heading: { ...Typography.headlineMedium, color: Colors.textInverse, textAlign: 'center', marginBottom: Spacing.xs },
  subheading: { ...Typography.bodyMedium, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: Spacing.xl },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.modal, padding: Spacing.xl, ...Shadows.xl },
  successBox: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.sm, marginBottom: Spacing.base },
  successTitle: { ...Typography.titleLarge, color: Colors.success },
  successText: { ...Typography.bodyMedium, color: Colors.textSecondary, textAlign: 'center' },
  cancelBtn: { alignItems: 'center', marginTop: Spacing.base },
  cancelText: { ...Typography.labelLarge, color: Colors.textTertiary },
});
