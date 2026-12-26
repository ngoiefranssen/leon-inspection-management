import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '@/theme';

// Skeleton block
const Bone: React.FC<{ w?: number | string; h?: number; radius?: number; style?: object }> = ({
  w = '100%', h = 16, radius = 8, style,
}) => (
  <View style={[{ width: w as any, height: h, borderRadius: radius, backgroundColor: Colors.surfaceVariant }, style]} />
);

export const SkeletonCard: React.FC<{ lines?: number }> = ({ lines = 3 }) => (
  <View style={styles.card}>
    <View style={styles.header}>
      <Bone w={48} h={48} radius={12} />
      <View style={{ flex: 1, gap: 8 }}>
        <Bone w="60%" h={14} />
        <Bone w="40%" h={12} />
      </View>
      <Bone w={70} h={26} radius={13} />
    </View>
    {Array.from({ length: lines - 1 }).map((_, i) => (
      <Bone key={i} w={i % 2 === 0 ? '80%' : '60%'} h={12} style={{ marginTop: 8 }} />
    ))}
  </View>
);

export const SkeletonList: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </>
);

// Empty state
type EmptyStateProps = {
  icon?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
};

export const EmptyState: React.FC<EmptyStateProps> = ({ title, subtitle, action }) => (
  <View style={styles.emptyContainer}>
    <View style={styles.emptyIconBox}>
      <Text style={styles.emptyIcon}>📭</Text>
    </View>
    <Text style={styles.emptyTitle}>{title}</Text>
    {subtitle ? <Text style={styles.emptySubtitle}>{subtitle}</Text> : null}
    {action ? <View style={{ marginTop: Spacing.base }}>{action}</View> : null}
  </View>
);

// Error state
export const ErrorState: React.FC<{ message?: string; onRetry?: () => void }> = ({
  message = 'Something went wrong',
  onRetry,
}) => (
  <View style={styles.emptyContainer}>
    <View style={[styles.emptyIconBox, { backgroundColor: Colors.errorSurface }]}>
      <Text style={styles.emptyIcon}>⚠️</Text>
    </View>
    <Text style={[styles.emptyTitle, { color: Colors.error }]}>Error</Text>
    <Text style={styles.emptySubtitle}>{message}</Text>
    {onRetry ? (
      <Text onPress={onRetry} style={styles.retryText}>Try Again</Text>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing['4xl'],
    paddingHorizontal: Spacing['2xl'],
  },
  emptyIconBox: {
    width: 80,
    height: 80,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.base,
  },
  emptyIcon: { fontSize: 36 },
  emptyTitle: { ...Typography.titleMedium, color: Colors.textPrimary, textAlign: 'center', marginBottom: Spacing.xs },
  emptySubtitle: { ...Typography.bodyMedium, color: Colors.textSecondary, textAlign: 'center' },
  retryText: { ...Typography.labelLarge, color: Colors.primaryContainer, marginTop: Spacing.base },
});
