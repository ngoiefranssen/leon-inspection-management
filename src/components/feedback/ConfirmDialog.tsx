import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({ visible, title, message, confirmLabel = 'Confirm', onConfirm, onCancel }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancel} onPress={onCancel} accessibilityRole="button">
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirm} onPress={onConfirm} accessibilityRole="button">
              <Text style={styles.confirmText}>{confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: Spacing.xl, backgroundColor: 'rgba(0,0,0,0.45)' },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.xl, ...Shadows.xl },
  title: { ...Typography.titleMedium, color: Colors.textPrimary, marginBottom: Spacing.sm },
  message: { ...Typography.bodyMedium, color: Colors.textSecondary, marginBottom: Spacing.lg },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.sm },
  cancel: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  cancelText: { ...Typography.labelLarge, color: Colors.textSecondary },
  confirm: { backgroundColor: Colors.error, borderRadius: Radius.button, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  confirmText: { ...Typography.labelLarge, color: Colors.textInverse },
});
