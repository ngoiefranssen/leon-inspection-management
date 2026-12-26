import React from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { useSettingsStore } from '@/store';

export default function SettingsScreen() {
  const router = useRouter();
  const { theme, language, setTheme, setLanguage } = useSettingsStore();
  const isDarkMode = theme === 'dark';
  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  const renderOption = (icon: string, title: string, subtitle?: string, control?: React.ReactNode) => (
    <View style={styles.optionRow}>
      <MaterialCommunityIcons name={icon as any} size={24} color={Colors.textSecondary} />
      <View style={styles.optionText}>
        <Text style={styles.optionTitle}>{title}</Text>
        {subtitle && <Text style={styles.optionSubtitle}>{subtitle}</Text>}
      </View>
      {control}
    </View>
  );

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.card}>
          {renderOption(
            'theme-light-dark',
            'Dark Mode',
            'Toggle dark theme',
            <Switch 
              value={isDarkMode} 
              onValueChange={toggleTheme}
              trackColor={{ false: Colors.surfaceVariant, true: Colors.primary }}
            />
          )}
          <View style={styles.divider} />
          {renderOption(
            'translate',
            'Language',
            language === 'en' ? 'English' : 'Français',
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => setLanguage(language === 'en' ? 'fr' : 'en')}
            >
              <Text style={styles.actionBtnText}>Change</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.card}>
          {renderOption(
            'bell-ring-outline',
            'Push Notifications',
            'Receive alerts on your device',
            <Switch value={true} onValueChange={() => {}} trackColor={{ true: Colors.primary }} />
          )}
          <View style={styles.divider} />
          {renderOption(
            'email-outline',
            'Email Summaries',
            'Daily report summaries',
            <Switch value={false} onValueChange={() => {}} trackColor={{ true: Colors.primary }} />
          )}
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.base },
  sectionTitle: { ...Typography.titleSmall, color: Colors.textSecondary, marginBottom: Spacing.sm, marginLeft: Spacing.sm },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.card, ...Shadows.xs, borderWidth: 1, borderColor: Colors.cardBorder, marginBottom: Spacing.lg },
  optionRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md },
  optionText: { flex: 1 },
  optionTitle: { ...Typography.bodyMedium, color: Colors.textPrimary },
  optionSubtitle: { ...Typography.labelSmall, color: Colors.textSecondary },
  divider: { height: 1, backgroundColor: Colors.divider, marginHorizontal: Spacing.md },
  actionBtn: { backgroundColor: Colors.primarySurface, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: Radius.full },
  actionBtnText: { ...Typography.labelMedium, color: Colors.primary },
});
