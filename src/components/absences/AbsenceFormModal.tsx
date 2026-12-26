import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { AbsenceForm } from '@/components/absences/AbsenceForm';
import { useAbsenceStore } from '@/store/absenceStore';
import { useUIStore } from '@/store';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

export function AbsenceFormModal({ visible, onClose, onSuccess }: Props) {
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const addRecord = useAbsenceStore((s) => s.addRecord);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer le formulaire" />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Gestion des absences</Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Fermer le formulaire"
            >
              <MaterialCommunityIcons name="close" size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <AbsenceForm
            onSubmit={(value) => {
              addRecord(value);
              showSnackbar('Demande de congé enregistrée', 'success');
              onClose();
              onSuccess?.();
            }}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.sm,
    backgroundColor: 'rgba(13,13,43,0.45)',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    maxHeight: '92%',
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
