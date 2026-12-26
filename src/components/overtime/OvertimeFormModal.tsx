import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { OvertimeForm } from '@/components/overtime/OvertimeForm';
import { useOvertimeStore } from '@/store/overtimeStore';
import { useAuthStore, useUIStore } from '@/store';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

export function OvertimeFormModal({ visible, onClose, onSuccess }: Props) {
  const user = useAuthStore((s) => s.user);
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const addRecord = useOvertimeStore((s) => s.addRecord);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer le formulaire" />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Heures supplémentaires</Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Fermer le formulaire"
            >
              <MaterialCommunityIcons name="close" size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <OvertimeForm
            onSubmit={({ hours, comment }) => {
              const userCode = user?.email ?? user?.id ?? 'inconnu';
              const userName = user ? `${user.firstName} ${user.lastName}` : undefined;
              addRecord({ hours, comment, userCode, userName });
              showSnackbar('Heures supplémentaires enregistrées', 'success');
              onClose();
              onSuccess?.();
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.base,
    backgroundColor: 'rgba(13,13,43,0.45)',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    paddingBottom: Spacing.base,
    ...Shadows.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
  },
  title: { ...Typography.titleMedium, color: Colors.textPrimary, flex: 1 },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
