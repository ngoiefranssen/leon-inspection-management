import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { AppButton, FormInput } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { SearchBar } from '@/components/forms/SearchBar';
import { TruckPhotoGrids } from '@/components/trucks/TruckPhotoGrids';
import { EMBARQUEMENT_GRID_COUNT, SHIFT_OPTIONS } from '@/embarquement/module';
import { TruckService } from '@/services/truck.service';
import { presentPhotoGrids } from '@/utils/photoGrids';
import { embarquementSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';
import type { PhotoGrid } from '@/types/weighbridgeDocumentation.types';
import type { WorkShift } from '@/types/embarquement.types';

export type EmbarquementFormValue = {
  truckId?: string;
  truckNumber: string;
  shift: WorkShift;
  comment: string;
  photoGrids: PhotoGrid[];
};

type Props = {
  initialTruckId?: string;
  initialTruckNumber?: string;
  initialShift?: WorkShift | '';
  initialComment?: string;
  initialGrids?: PhotoGrid[];
  submitLabel: string;
  pending?: boolean;
  onSubmit: (value: EmbarquementFormValue) => void;
};

export function EmbarquementForm({
  initialTruckId,
  initialTruckNumber = '',
  initialShift = '',
  initialComment = '',
  initialGrids,
  submitLabel,
  pending,
  onSubmit,
}: Props) {
  const [truckId, setTruckId] = useState<string | undefined>(initialTruckId);
  const [truckNumber, setTruckNumber] = useState(initialTruckNumber);
  const [truckPickerOpen, setTruckPickerOpen] = useState(false);
  const [truckSearch, setTruckSearch] = useState('');
  const [shift, setShift] = useState<WorkShift | ''>(initialShift);
  const [comment, setComment] = useState(initialComment);
  const [grids, setGrids] = useState<PhotoGrid[]>(() => presentPhotoGrids(initialGrids, EMBARQUEMENT_GRID_COUNT));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: truckResponse } = useQuery({
    queryKey: ['trucks', 'embarquement-picker'],
    queryFn: () => TruckService.getAll({}, 1, 200),
  });

  const filteredTrucks = useMemo(() => {
    const list = truckResponse?.data ?? [];
    const q = truckSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((truck) => (
      [truck.truckNumber, truck.name ?? '', truck.trailerNumber, truck.licensePlate, truck.operatorName]
        .join(' ')
        .toLowerCase()
        .includes(q)
    ));
  }, [truckResponse?.data, truckSearch]);

  const handleSubmit = () => {
    const parsed = validateForm(embarquementSchema, {
      truckNumber,
      shift,
      comment,
    });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    onSubmit({
      truckId,
      truckNumber: parsed.data.truckNumber.toUpperCase(),
      shift: parsed.data.shift,
      comment: parsed.data.comment ?? '',
      photoGrids: grids,
    });
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <FormInput
          label="Truck *"
          value={truckNumber}
          onChangeText={(value) => {
            setTruckNumber(value);
            setTruckId(undefined);
            setErrors((current) => ({ ...current, truckNumber: '' }));
          }}
          placeholder="7273AV05"
          autoCapitalize="characters"
          leftIcon="truck"
          rightIcon="magnify"
          onRightIconPress={() => setTruckPickerOpen(true)}
          error={errors.truckNumber}
        />
        <TouchableOpacity
          style={styles.pickTruckBtn}
          onPress={() => setTruckPickerOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Rechercher un truck existant"
        >
          <MaterialCommunityIcons name="magnify" size={18} color={Colors.primary} />
          <Text style={styles.pickTruckText}>Rechercher et sélectionner un truck</Text>
        </TouchableOpacity>

        <Text style={[styles.fieldLabel, errors.shift ? { color: Colors.error } : null]}>
          Type de travail (Shift) *
        </Text>
        <View style={styles.shiftGroup}>
          {SHIFT_OPTIONS.map((option) => {
            const selected = shift === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[styles.shiftChip, selected && styles.shiftChipActive]}
                onPress={() => {
                  setShift(option.value);
                  setErrors((current) => ({ ...current, shift: '' }));
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={option.label}
              >
                <MaterialCommunityIcons
                  name={option.value === 'day' ? 'weather-sunny' : 'weather-night'}
                  size={18}
                  color={selected ? Colors.textInverse : Colors.textSecondary}
                />
                <Text style={[styles.shiftChipText, selected && styles.shiftChipTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {errors.shift ? <Text style={styles.errorText}>{errors.shift}</Text> : null}
      </View>

      <TruckPhotoGrids
        storedGrids={grids}
        minimumCount={EMBARQUEMENT_GRID_COUNT}
        addCount={1}
        allowDeleteGrids
        padToMinimum={false}
        identification={truckNumber.trim() || undefined}
        onPersist={async (photoGrids) => setGrids(photoGrids)}
      />

      <View style={styles.card}>
        <CommentField value={comment} onChangeText={setComment} />
      </View>

      <AppButton
        label={pending ? 'Enregistrement…' : submitLabel}
        onPress={handleSubmit}
        loading={pending}
        icon="content-save"
      />

      <Modal
        visible={truckPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setTruckPickerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setTruckPickerOpen(false)}
            accessibilityLabel="Fermer"
          />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sélectionner un truck</Text>
              <TouchableOpacity
                onPress={() => setTruckPickerOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Fermer"
              >
                <MaterialCommunityIcons name="close" size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <SearchBar
              value={truckSearch}
              onChangeText={setTruckSearch}
              placeholder="Rechercher un truck, plaque, opérateur…"
              accessibilityLabel="Rechercher un truck"
              style={styles.modalSearch}
            />
            <ScrollView style={styles.truckList} keyboardShouldPersistTaps="handled">
              {filteredTrucks.length === 0 ? (
                <Text style={styles.emptyText}>Aucun truck trouvé.</Text>
              ) : (
                filteredTrucks.map((truck) => {
                  const selected = truckId === truck.id;
                  return (
                    <TouchableOpacity
                      key={truck.id}
                      style={[styles.truckOption, selected && styles.truckOptionActive]}
                      onPress={() => {
                        setTruckId(truck.id);
                        setTruckNumber(truck.truckNumber);
                        setErrors((current) => ({ ...current, truckNumber: '' }));
                        setTruckSearch('');
                        setTruckPickerOpen(false);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Sélectionner ${truck.truckNumber}`}
                    >
                      <MaterialCommunityIcons
                        name="truck"
                        size={20}
                        color={selected ? Colors.primary : Colors.textTertiary}
                      />
                      <View style={styles.truckInfo}>
                        <Text style={[styles.truckTitle, selected && { color: Colors.primary }]}>
                          {truck.truckNumber}
                        </Text>
                        <Text style={styles.truckSub}>
                          {[truck.name, truck.licensePlate, truck.operatorName].filter(Boolean).join(' · ') || '—'}
                        </Text>
                      </View>
                      {selected ? <MaterialCommunityIcons name="check-circle" size={20} color={Colors.primary} /> : null}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.base, paddingBottom: 120 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    ...Shadows.card,
  },
  pickTruckBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: Radius.full,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.base,
    backgroundColor: Colors.primarySurface,
  },
  pickTruckText: { ...Typography.labelMedium, color: Colors.primary },
  fieldLabel: { ...Typography.labelMedium, color: Colors.textSecondary, marginBottom: Spacing.xs },
  shiftGroup: { flexDirection: 'row', gap: Spacing.xs, marginBottom: Spacing.sm },
  shiftChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceVariant,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  shiftChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  shiftChipText: { ...Typography.labelMedium, color: Colors.textSecondary },
  shiftChipTextActive: { color: Colors.textInverse },
  errorText: { ...Typography.bodySmall, color: Colors.error, marginBottom: Spacing.sm },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.base,
    backgroundColor: 'rgba(13,13,43,0.45)',
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    padding: Spacing.base,
    maxHeight: '75%',
    ...Shadows.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  modalTitle: { ...Typography.titleMedium, color: Colors.textPrimary },
  modalSearch: {
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  truckList: { maxHeight: 340 },
  truckOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    marginBottom: Spacing.xs,
  },
  truckOptionActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySurface },
  truckInfo: { flex: 1 },
  truckTitle: { ...Typography.titleSmall, color: Colors.textPrimary },
  truckSub: { ...Typography.bodySmall, color: Colors.textSecondary },
  emptyText: { ...Typography.bodySmall, color: Colors.textSecondary, textAlign: 'center', paddingVertical: Spacing.lg },
});
