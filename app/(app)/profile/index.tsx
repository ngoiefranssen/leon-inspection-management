import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { format } from 'date-fns';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { BurgerButton } from '@/components/layout/BurgerMenu';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useAuthStore, useUIStore } from '@/store';
import { useI18n } from '@/i18n';
import { labelForGender, labelForMaritalStatus } from '@/types';

function formatRole(role?: string) {
  if (!role) return 'Operator';
  return role.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value?: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <MaterialCommunityIcons name={icon as any} size={18} color={Colors.primary} />
      </View>
      <View style={styles.infoCopy}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value?.trim() ? value : '—'}</Text>
      </View>
    </View>
  );
}

function MenuRow({
  icon,
  label,
  hint,
  onPress,
  danger = false,
}: {
  icon: string;
  label: string;
  hint?: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.menuRow} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <View style={[styles.menuIcon, danger && styles.menuIconDanger]}>
        <MaterialCommunityIcons name={icon as any} size={20} color={danger ? Colors.error : Colors.primary} />
      </View>
      <View style={styles.infoCopy}>
        <Text style={[styles.menuLabel, danger && { color: Colors.error }]}>{label}</Text>
        {hint ? <Text style={styles.menuHint}>{hint}</Text> : null}
      </View>
      {!danger ? <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textTertiary} /> : null}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { user, clearAuth, updateUser } = useAuthStore();
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [cardSheet, setCardSheet] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase() || 'HH';
  const fullName = `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() || 'HH WMS';
  const assignment = [user?.warehouseName, user?.departmentName].filter(Boolean).join(' · ');

  const replaceIdentityCard = async (source: 'camera' | 'library') => {
    setCardSheet(false);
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
      updateUser({
        identityCardImage: result.assets[0].uri,
        identityCardUpdatedAt: new Date().toISOString(),
      });
      showSnackbar('Carte d\'identité mise à jour', 'success');
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerBar}>
          <BurgerButton />
          <Text style={styles.headerTitle}>{t('profile')}</Text>
          <View style={styles.headerSpacer} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.identityCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.identityCopy}>
            <Text style={styles.name}>{fullName}</Text>
            <View style={styles.badgeRow}>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>{formatRole(user?.roleName)}</Text>
              </View>
              <View style={styles.statusBadge}>
                <View style={[styles.statusDot, user?.isActive === false && styles.statusDotOff]} />
                <Text style={styles.statusText}>{user?.isActive === false ? 'Inactive' : 'Active'}</Text>
              </View>
            </View>
            {assignment ? <Text style={styles.assignment}>{assignment}</Text> : null}
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.card}>
            <InfoRow icon="email-outline" label="Email" value={user?.email} />
            <View style={styles.divider} />
            <InfoRow icon="phone-outline" label="Phone" value={user?.phone || 'Not set'} />
            <View style={styles.divider} />
            <InfoRow icon="account-outline" label="Genre" value={labelForGender(user?.gender)} />
            <View style={styles.divider} />
            <InfoRow icon="heart-outline" label="État civil" value={labelForMaritalStatus(user?.maritalStatus)} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Identity card</Text>
          <View style={styles.card}>
            <View style={styles.documentHead}>
              <View style={styles.infoCopy}>
                <Text style={styles.infoLabel}>Numéro</Text>
                <Text style={styles.documentNumber}>{user?.identityCardNumber || 'Non renseignée'}</Text>
              </View>
              <MaterialCommunityIcons name="card-account-details-outline" size={28} color={Colors.primary} />
            </View>
            {user?.identityCardImage ? (
              <Image source={{ uri: user.identityCardImage }} style={styles.cardImage} />
            ) : (
              <View style={styles.cardPlaceholder}>
                <MaterialCommunityIcons name="card-plus-outline" size={28} color={Colors.textTertiary} />
                <Text style={styles.placeholderText}>Aucune photo de carte</Text>
              </View>
            )}
            <TouchableOpacity
              style={styles.updateBtn}
              onPress={() => setCardSheet(true)}
              accessibilityRole="button"
              accessibilityLabel="Mettre à jour la carte d'identité"
            >
              <MaterialCommunityIcons name="camera-outline" size={18} color={Colors.primary} />
              <Text style={styles.updateText}>Mettre à jour la carte d'identité</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Assignment</Text>
          <View style={styles.card}>
            <InfoRow icon="warehouse" label="Warehouse" value={user?.warehouseName} />
            <View style={styles.divider} />
            <InfoRow icon="domain" label="Department" value={user?.departmentName} />
            {user?.lastLogin ? (
              <>
                <View style={styles.divider} />
                <InfoRow icon="clock-outline" label="Last sign-in" value={format(new Date(user.lastLogin), 'dd MMM yyyy, HH:mm')} />
              </>
            ) : null}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('preferences')}</Text>
          <View style={styles.card}>
            <MenuRow
              icon="cog-outline"
              label={t('appSettings')}
              hint={t('appSettingsHint')}
              onPress={() => router.push('/settings')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.card}>
            <MenuRow icon="logout" label="Sign Out" onPress={() => setConfirmLogout(true)} danger />
          </View>
        </View>

        <Text style={styles.version}>HH WMS · Version 1.0.0</Text>
      </ScrollView>

      <Modal visible={cardSheet} transparent animationType="fade" onRequestClose={() => setCardSheet(false)}>
        <View style={styles.sheetBackdrop}>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setCardSheet(false)} accessibilityLabel="Fermer" />
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Mettre à jour la carte</Text>
            <Text style={styles.sheetBody}>Remplacez la photo par la carte à jour.</Text>
            <TouchableOpacity style={styles.sheetAction} onPress={() => { void replaceIdentityCard('camera'); }} accessibilityRole="button">
              <MaterialCommunityIcons name="camera-outline" size={20} color={Colors.primary} />
              <Text style={styles.sheetActionText}>Appareil photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sheetAction} onPress={() => { void replaceIdentityCard('library'); }} accessibilityRole="button">
              <MaterialCommunityIcons name="image-outline" size={20} color={Colors.primary} />
              <Text style={styles.sheetActionText}>Galerie</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sheetCancel} onPress={() => setCardSheet(false)} accessibilityRole="button">
              <Text style={styles.sheetCancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={confirmLogout}
        title="Sign Out"
        message="Are you sure you want to sign out?"
        confirmLabel="Sign Out"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          clearAuth();
          router.replace('/(auth)/login');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  headerSpacer: { width: 40 },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.base,
    marginBottom: Spacing.lg,
    ...Shadows.sm,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...Typography.titleLarge, color: Colors.textInverse },
  identityCopy: { flex: 1 },
  name: { ...Typography.titleMedium, color: Colors.textPrimary },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xs },
  roleBadge: {
    backgroundColor: Colors.primarySurface,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  roleText: { ...Typography.labelSmall, color: Colors.primary },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.success },
  statusDotOff: { backgroundColor: Colors.error },
  statusText: { ...Typography.labelSmall, color: Colors.textSecondary },
  assignment: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: Spacing.xs },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.base, paddingBottom: 120 },
  section: { marginBottom: Spacing.lg },
  sectionTitle: {
    ...Typography.labelSmall,
    color: Colors.textTertiary,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCopy: { flex: 1 },
  infoLabel: { ...Typography.labelSmall, color: Colors.textTertiary },
  infoValue: { ...Typography.bodyMedium, color: Colors.textPrimary, marginTop: 2 },
  divider: { height: 1, backgroundColor: Colors.divider, marginLeft: 64 },
  documentHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md },
  documentNumber: { ...Typography.titleSmall, color: Colors.textPrimary, marginTop: 2, letterSpacing: 0.4 },
  cardImage: { width: '100%', height: 180, backgroundColor: Colors.surfaceVariant },
  cardPlaceholder: {
    marginHorizontal: Spacing.md,
    height: 120,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.outline,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  placeholderText: { ...Typography.bodySmall, color: Colors.textTertiary },
  updateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    margin: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.button,
    backgroundColor: Colors.primarySurface,
  },
  updateText: { ...Typography.labelLarge, color: Colors.primary },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconDanger: { backgroundColor: Colors.errorSurface },
  menuLabel: { ...Typography.bodyMedium, color: Colors.textPrimary },
  menuHint: { ...Typography.bodySmall, color: Colors.textTertiary, marginTop: 2 },
  version: { ...Typography.labelSmall, color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.sm },
  sheetBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(13,13,43,0.45)' },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.bottomSheet,
    borderTopRightRadius: Radius.bottomSheet,
    padding: Spacing.xl,
    paddingBottom: Spacing['3xl'],
    ...Shadows.xl,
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
