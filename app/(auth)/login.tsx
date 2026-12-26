import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { FormInput, AppButton } from '@/components/forms/FormInput';
import { AuthService } from '@/services/auth.service';
import { useAuthStore, useUIStore } from '@/store';
import { loginSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';

const { height } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [email, setEmail] = useState('jean.mutombo@hhwms.cd');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleLogin = async () => {
    const parsed = validateForm(loginSchema, { email, password });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const { user, token } = await AuthService.login({ email: parsed.data.email, password: parsed.data.password });
      setUser(user, token);
      router.replace('/(app)/dashboard');
    } catch (e: any) {
      showSnackbar(e.message ?? 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={Colors.gradientDark} style={styles.gradient}>
        {/* Top branding */}
        <View style={styles.brandSection}>
          <View style={styles.logoBox}>
            <MaterialCommunityIcons name="warehouse" size={40} color={Colors.onPrimary} />
          </View>
          <Text style={styles.appName}>HH WMS</Text>
          <Text style={styles.appTagline}>Warehouse Management System</Text>
        </View>

        {/* Card */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Welcome back</Text>
            <Text style={styles.cardSubtitle}>Sign in to your account to continue</Text>

            <FormInput
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              placeholder="you@hhwms.cd"
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="email-outline"
              error={errors.email}
              style={{ marginTop: Spacing.base }}
            />

            <FormInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              leftIcon="lock-outline"
              rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
              onRightIconPress={() => setShowPassword(!showPassword)}
              error={errors.password}
            />

            <TouchableOpacity
              style={styles.forgotBtn}
              onPress={() => router.push('/(auth)/forgot-password')}
              accessibilityRole="button"
              accessibilityLabel="Forgot password"
            >
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            <AppButton
              label={loading ? 'Signing in…' : 'Sign In'}
              onPress={handleLogin}
              loading={loading}
              icon="login"
              style={{ marginTop: Spacing.base }}
            />

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.registerBtn}
              onPress={() => router.push('/(auth)/register')}
              accessibilityRole="button"
              accessibilityLabel="Create account"
            >
              <Text style={styles.registerText}>
                Don't have an account?{'  '}
                <Text style={styles.registerLink}>Create one</Text>
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footer}>© 2026 HH Warehouse Management · v1.0.0</Text>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  gradient: { flex: 1 },
  brandSection: {
    alignItems: 'center',
    paddingTop: height * 0.07,
    paddingBottom: Spacing.xl,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: Radius['2xl'],
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  appName: { ...Typography.headlineMedium, color: Colors.textInverse, letterSpacing: 1 },
  appTagline: { ...Typography.bodyMedium, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  scrollContent: { paddingHorizontal: Spacing.base, paddingBottom: Spacing['3xl'] },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.modal,
    padding: Spacing.xl,
    ...Shadows.xl,
  },
  cardTitle: { ...Typography.headlineSmall, color: Colors.textPrimary },
  cardSubtitle: { ...Typography.bodyMedium, color: Colors.textSecondary, marginTop: 4 },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: Spacing.xs, marginTop: Spacing.xs },
  forgotText: { ...Typography.labelMedium, color: Colors.primaryContainer },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.base, gap: Spacing.sm },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.divider },
  dividerText: { ...Typography.bodySmall, color: Colors.textTertiary },
  registerBtn: { alignItems: 'center', paddingVertical: Spacing.xs },
  registerText: { ...Typography.bodyMedium, color: Colors.textSecondary },
  registerLink: { color: Colors.primaryContainer, fontWeight: '600' },
  footer: { ...Typography.labelSmall, color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginTop: Spacing.xl },
});
