import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { useSettingsStore, type ThemePreference } from '@/store/settingsStore';
import { LANGUAGES, languageLabel, useI18n } from '@/i18n';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function ChoiceRow({
  icon,
  title,
  hint,
  selected,
  onPress,
}: {
  icon: IconName;
  title: string;
  hint: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={title}
    >
      <View style={[styles.iconBox, selected && styles.iconBoxActive]}>
        <MaterialCommunityIcons name={icon} size={20} color={selected ? Colors.textInverse : Colors.primary} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowHint}>{hint}</Text>
      </View>
      <MaterialCommunityIcons
        name={selected ? 'radiobox-marked' : 'radiobox-blank'}
        size={22}
        color={selected ? Colors.primary : Colors.textTertiary}
      />
    </TouchableOpacity>
  );
}

function ToggleRow({
  icon,
  title,
  hint,
  value,
  onValueChange,
}: {
  icon: IconName;
  title: string;
  hint: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.iconBox}>
        <MaterialCommunityIcons name={icon} size={20} color={Colors.primary} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowHint}>{hint}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.outlineVariant, true: Colors.primaryContainer }}
        thumbColor={value ? Colors.primary : Colors.surface}
        accessibilityLabel={title}
      />
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { t, language } = useI18n();
  const [languageOpen, setLanguageOpen] = useState(false);
  const theme = useSettingsStore((s) => s.theme);
  const pushNotifications = useSettingsStore((s) => s.pushNotifications);
  const emailNotifications = useSettingsStore((s) => s.emailNotifications);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const setPushNotifications = useSettingsStore((s) => s.setPushNotifications);
  const setEmailNotifications = useSettingsStore((s) => s.setEmailNotifications);

  const themes: { value: ThemePreference; icon: IconName; title: string; hint: string }[] = [
    { value: 'light', icon: 'white-balance-sunny', title: t('themeLight'), hint: t('themeLightHint') },
    { value: 'dark', icon: 'moon-waning-crescent', title: t('themeDark'), hint: t('themeDarkHint') },
    { value: 'system', icon: 'theme-light-dark', title: t('themeSystem'), hint: t('themeSystemHint') },
  ];

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel={t('back')}
          >
            <MaterialCommunityIcons name="arrow-left" size={22} color={Colors.textInverse} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('settings')}</Text>
          <View style={styles.headerSpacer} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Section title={t('appearance')}>
          {themes.map((item, index) => (
            <View key={item.value}>
              {index > 0 ? <View style={styles.divider} /> : null}
              <ChoiceRow
                icon={item.icon}
                title={item.title}
                hint={item.hint}
                selected={theme === item.value}
                onPress={() => setTheme(item.value)}
              />
            </View>
          ))}
        </Section>

        <Section title={t('language')}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => setLanguageOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={t('language')}
          >
            <View style={styles.iconBox}>
              <MaterialCommunityIcons name="translate" size={20} color={Colors.primary} />
            </View>
            <View style={styles.copy}>
              <Text style={styles.rowTitle}>{languageLabel(language)}</Text>
              <Text style={styles.rowHint}>{t('languageHint')}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textTertiary} />
          </TouchableOpacity>
        </Section>

        <Section title={t('notifications')}>
          <ToggleRow
            icon="bell-ring-outline"
            title={t('push')}
            hint={t('pushHint')}
            value={pushNotifications}
            onValueChange={setPushNotifications}
          />
          <View style={styles.divider} />
          <ToggleRow
            icon="email-outline"
            title={t('email')}
            hint={t('emailHint')}
            value={emailNotifications}
            onValueChange={setEmailNotifications}
          />
        </Section>

        <Section title={t('about')}>
          <View style={styles.aboutRow}>
            <View style={styles.iconBox}>
              <MaterialCommunityIcons name="shield-check-outline" size={20} color={Colors.primary} />
            </View>
            <Text style={styles.aboutText}>{t('version')}</Text>
          </View>
        </Section>
      </ScrollView>

      <Modal visible={languageOpen} transparent animationType="fade" onRequestClose={() => setLanguageOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setLanguageOpen(false)} accessibilityLabel={t('cancel')} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t('chooseLanguage')}</Text>
            <Text style={styles.modalHint}>{t('chooseLanguageHint')}</Text>
            {LANGUAGES.map((item, index) => {
              const selected = language === item.code;
              return (
                <View key={item.code}>
                  {index > 0 ? <View style={styles.modalDivider} /> : null}
                  <TouchableOpacity
                    style={styles.languageRow}
                    onPress={() => {
                      setLanguage(item.code);
                      setLanguageOpen(false);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={item.nativeName}
                  >
                    <View style={styles.copy}>
                      <Text style={styles.rowTitle}>{item.nativeName}</Text>
                      <Text style={styles.rowHint}>{item.englishName}</Text>
                    </View>
                    <MaterialCommunityIcons
                      name={selected ? 'check-circle' : 'checkbox-blank-circle-outline'}
                      size={22}
                      color={selected ? Colors.primary : Colors.textTertiary}
                    />
                  </TouchableOpacity>
                </View>
              );
            })}
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setLanguageOpen(false)}
              accessibilityRole="button"
              accessibilityLabel={t('cancel')}
            >
              <Text style={styles.cancelText}>{t('cancel')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  headerSpacer: { width: 40 },
  scroll: { flex: 1 },
  content: { padding: Spacing.base, paddingBottom: 40 },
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: { backgroundColor: Colors.primary },
  copy: { flex: 1 },
  rowTitle: { ...Typography.bodyMedium, color: Colors.textPrimary },
  rowHint: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  divider: { height: 1, backgroundColor: Colors.divider, marginLeft: 68 },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
  },
  aboutText: { ...Typography.bodyMedium, color: Colors.textPrimary },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.base,
    backgroundColor: 'rgba(13,13,43,0.45)',
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.sm,
    ...Shadows.xl,
  },
  modalTitle: { ...Typography.titleMedium, color: Colors.textPrimary, paddingHorizontal: Spacing.base },
  modalHint: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    paddingHorizontal: Spacing.base,
    marginTop: 4,
    marginBottom: Spacing.sm,
  },
  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  modalDivider: { height: 1, backgroundColor: Colors.divider, marginHorizontal: Spacing.base },
  cancelBtn: { alignItems: 'center', paddingVertical: Spacing.md },
  cancelText: { ...Typography.labelLarge, color: Colors.primary },
});
