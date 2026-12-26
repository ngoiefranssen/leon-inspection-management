import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Shadows, Radius } from '@/theme';

type Props = {
  value: string | number;
  label: string;
  icon: string;
  iconColor?: string;
  iconBg?: string;
  trend?: number;
  trendLabel?: string;
  onPress?: () => void;
  style?: ViewStyle;
};

export const StatCard: React.FC<Props> = ({
  value,
  label,
  icon,
  iconColor = Colors.onPrimary,
  iconBg = Colors.primary,
  trend,
  trendLabel,
  onPress,
  style,
}) => {
  const trendPositive = trend !== undefined && trend >= 0;
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      onPress={onPress}
      style={[styles.card, style]}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      <View style={styles.header}>
        <View style={[styles.iconBox, { backgroundColor: iconBg }]}>
          <MaterialCommunityIcons name={icon as any} size={22} color={iconColor} />
        </View>
        {trend !== undefined && (
          <View style={[styles.trendBadge, { backgroundColor: trendPositive ? Colors.successSurface : Colors.errorSurface }]}>
            <MaterialCommunityIcons
              name={trendPositive ? 'trending-up' : 'trending-down'}
              size={12}
              color={trendPositive ? Colors.success : Colors.error}
            />
            <Text style={[styles.trendText, { color: trendPositive ? Colors.success : Colors.error }]}>
              {Math.abs(trend)}%
            </Text>
          </View>
        )}
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
      {trendLabel ? <Text style={styles.trendLabel}>{trendLabel}</Text> : null}
    </Container>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    padding: Spacing.base,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    minWidth: 150,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: Radius.full,
    gap: 2,
  },
  trendText: { ...Typography.labelSmall },
  value: { ...Typography.headlineSmall, color: Colors.textPrimary, marginBottom: 2 },
  label: { ...Typography.bodySmall, color: Colors.textSecondary },
  trendLabel: { ...Typography.labelSmall, color: Colors.textTertiary, marginTop: 4 },
});
