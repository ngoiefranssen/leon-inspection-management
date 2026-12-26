import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Shadows, Radius } from '@/theme';

type NotificationCardProps = {
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  timestamp: string;
  timeLabel?: string;
  markReadLabel?: string;
  onPress: () => void;
  onMarkRead?: () => void;
};

const TYPE_ICONS: Record<string, { icon: string; color: string; bg: string }> = {
  truck_arrived: { icon: 'truck-check', color: Colors.success, bg: Colors.successSurface },
  inspection_required: { icon: 'clipboard-alert', color: Colors.warning, bg: Colors.warningSurface },
  inspection_completed: { icon: 'clipboard-check', color: Colors.success, bg: Colors.successSurface },
  weighbridge_required: { icon: 'scale-unbalanced', color: Colors.info, bg: Colors.infoSurface },
  weighbridge_completed: { icon: 'scale', color: Colors.success, bg: Colors.successSurface },
  task_assigned: { icon: 'clipboard-plus', color: Colors.tertiary, bg: Colors.tertiarySurface },
  task_overdue: { icon: 'clock-alert', color: Colors.error, bg: Colors.errorSurface },
  system: { icon: 'cog', color: Colors.textTertiary, bg: Colors.surfaceVariant },
  alert: { icon: 'alert', color: Colors.error, bg: Colors.errorSurface },
  info: { icon: 'information', color: Colors.info, bg: Colors.infoSurface },
};

export const NotificationCard: React.FC<NotificationCardProps> = ({
  type, title, body, isRead, timestamp, timeLabel, markReadLabel, onPress, onMarkRead,
}) => {
  const config = TYPE_ICONS[type] ?? TYPE_ICONS.info;

  return (
    <TouchableOpacity
      style={[styles.card, !isRead && styles.unread]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {!isRead && <View style={styles.unreadDot} />}
      <View style={[styles.iconBox, { backgroundColor: config.bg }]}>
        <MaterialCommunityIcons name={config.icon as any} size={20} color={config.color} />
      </View>
      <View style={styles.content}>
        <Text style={[styles.title, !isRead && styles.titleUnread]}>{title}</Text>
        <Text style={styles.body} numberOfLines={2}>{body}</Text>
        <Text style={styles.time}>{timeLabel ?? new Date(timestamp).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
      </View>
      {!isRead && onMarkRead && (
        <TouchableOpacity onPress={onMarkRead} style={styles.markReadBtn} accessibilityLabel={markReadLabel ?? 'Mark as read'}>
          <MaterialCommunityIcons name="check" size={16} color={Colors.primary} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    padding: Spacing.base,
    marginBottom: Spacing.xs,
    ...Shadows.xs,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: Spacing.sm,
    position: 'relative',
  },
  unread: { borderLeftWidth: 3, borderLeftColor: Colors.primary },
  unreadDot: {
    position: 'absolute',
    top: 16,
    left: -7,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  iconBox: { width: 40, height: 40, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1 },
  title: { ...Typography.titleSmall, color: Colors.textPrimary, marginBottom: 2 },
  titleUnread: { color: Colors.primary },
  body: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: 4 },
  time: { ...Typography.labelSmall, color: Colors.textTertiary },
  markReadBtn: { padding: 4 },
});
