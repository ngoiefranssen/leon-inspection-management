import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { addDays, addMonths, format, isSameDay, isSameMonth, startOfMonth, startOfWeek } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme';
import { formatFilterDate } from '@/utils/dateFilter';

const WEEKDAYS = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'];

function parseInputDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return new Date();
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return new Date();
  return date;
}

function toInputValue(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function DateFilterField({
  value,
  onChange,
  label = 'Date',
  style,
  allowClear = true,
  emptyLabel = 'Toutes les dates',
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  style?: ViewStyle;
  allowClear?: boolean;
  emptyLabel?: string;
}) {
  const hasDate = Boolean(formatFilterDate(value));
  const selected = parseInputDate(value);
  const [open, setOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(selected));

  const openCalendar = () => {
    setVisibleMonth(startOfMonth(parseInputDate(value)));
    setOpen(true);
  };

  const choose = (date: Date) => {
    onChange(toInputValue(date));
    setOpen(false);
  };

  const gridStart = startOfWeek(startOfMonth(visibleMonth), { weekStartsOn: 1 });
  const days = Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));

  return (
    <View style={[styles.row, style]}>
      <TouchableOpacity
        style={styles.field}
        onPress={openCalendar}
        accessibilityRole="button"
        accessibilityLabel={`Sélectionner ${label}`}
      >
        <MaterialCommunityIcons name="calendar" size={20} color={Colors.primary} />
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{formatFilterDate(value) || emptyLabel}</Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} accessibilityLabel="Fermer le calendrier" />
          <View style={styles.calendar}>
            <View style={styles.monthRow}>
              <TouchableOpacity
                onPress={() => setVisibleMonth((month) => addMonths(month, -1))}
                accessibilityRole="button"
                accessibilityLabel="Mois précédent"
                style={styles.monthBtn}
              >
                <MaterialCommunityIcons name="chevron-left" size={22} color={Colors.primary} />
              </TouchableOpacity>
              <Text style={styles.monthTitle}>{format(visibleMonth, 'MMMM yyyy', { locale: fr })}</Text>
              <TouchableOpacity
                onPress={() => setVisibleMonth((month) => addMonths(month, 1))}
                accessibilityRole="button"
                accessibilityLabel="Mois suivant"
                style={styles.monthBtn}
              >
                <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map((day) => (
                <Text key={day} style={styles.weekday}>{day}</Text>
              ))}
            </View>

            <View style={styles.grid}>
              {days.map((day) => {
                const inMonth = isSameMonth(day, visibleMonth);
                const isSelected = hasDate && isSameDay(day, selected);
                const isToday = isSameDay(day, new Date());
                return (
                  <TouchableOpacity
                    key={day.toISOString()}
                    style={styles.dayCell}
                    onPress={() => choose(day)}
                    accessibilityRole="button"
                    accessibilityLabel={format(day, 'd MMMM yyyy', { locale: fr })}
                    accessibilityState={{ selected: isSelected }}
                  >
                    <View style={[styles.day, isSelected && styles.daySelected, !isSelected && isToday && styles.dayToday]}>
                      <Text style={[
                        styles.dayText,
                        !inMonth && styles.dayOutside,
                        isSelected && styles.dayTextSelected,
                        !isSelected && isToday && styles.dayTextToday,
                      ]}>
                        {format(day, 'd')}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.calendarActions}>
              {allowClear ? (
                <TouchableOpacity style={styles.todayBtn} onPress={() => { onChange(''); setOpen(false); }} accessibilityRole="button">
                  <Text style={styles.todayText}>Toutes les dates</Text>
                </TouchableOpacity>
              ) : <View />}
              <TouchableOpacity style={styles.todayBtn} onPress={() => choose(new Date())} accessibilityRole="button">
                <Text style={styles.todayText}>Aujourd'hui</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { backgroundColor: Colors.surface, paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.outline,
    borderRadius: Radius.input,
    backgroundColor: Colors.surface,
    minHeight: 48,
    paddingHorizontal: Spacing.md,
  },
  label: { ...Typography.labelMedium, color: Colors.textSecondary },
  value: { ...Typography.bodyMedium, color: Colors.textPrimary, flex: 1 },
  backdrop: { flex: 1, justifyContent: 'center', padding: Spacing.xl, backgroundColor: 'rgba(13,13,43,0.45)' },
  calendar: { backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.base, ...Shadows.xl },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  monthBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  monthTitle: { ...Typography.titleSmall, color: Colors.textPrimary, textTransform: 'capitalize' },
  weekRow: { flexDirection: 'row', marginBottom: Spacing.xs },
  weekday: { flex: 1, textAlign: 'center', ...Typography.labelSmall, color: Colors.textTertiary },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.285%', alignItems: 'center', paddingVertical: 2 },
  day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  daySelected: { backgroundColor: Colors.primary },
  dayToday: { borderWidth: 1, borderColor: Colors.primary },
  dayText: { ...Typography.bodyMedium, color: Colors.textPrimary },
  dayOutside: { color: Colors.textDisabled },
  dayTextSelected: { color: Colors.textInverse, fontWeight: '700' },
  dayTextToday: { color: Colors.primary, fontWeight: '700' },
  calendarActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.sm },
  todayBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  todayText: { ...Typography.labelLarge, color: Colors.primary },
});
