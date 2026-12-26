import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DateFilterField } from '@/components/forms/DateFilterField';
import { Colors, Spacing, Typography } from '@/theme';
import { formatPeriodLabel, getPayrollPeriod } from '@/utils/payrollPeriod';

type Props = {
  from: string;
  to: string;
  onChangeFrom: (value: string) => void;
  onChangeTo: (value: string) => void;
};

export function DateRangeFilterField({ from, to, onChangeFrom, onChangeTo }: Props) {
  const period = getPayrollPeriod();
  const isCurrentPeriod = from === period.from && to === period.to;

  return (
    <View style={styles.wrap}>
      <View style={styles.fields}>
        <DateFilterField label="Du" value={from} onChange={onChangeFrom} style={styles.field} />
        <DateFilterField label="Au" value={to} onChange={onChangeTo} style={styles.field} />
      </View>
      <View style={styles.metaRow}>
        <Text style={styles.periodText}>
          Période : {formatPeriodLabel(from, to)}
        </Text>
        {!isCurrentPeriod ? (
          <TouchableOpacity
            onPress={() => {
              onChangeFrom(period.from);
              onChangeTo(period.to);
            }}
            accessibilityRole="button"
            accessibilityLabel="Revenir à la période du 25 au 25"
          >
            <Text style={styles.resetText}>25 au 25</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  fields: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.base, paddingTop: Spacing.sm },
  field: { flex: 1, paddingHorizontal: 0, paddingVertical: 0, borderBottomWidth: 0, backgroundColor: 'transparent' },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  periodText: { ...Typography.labelSmall, color: Colors.textSecondary, flex: 1 },
  resetText: { ...Typography.labelMedium, color: Colors.primary, fontWeight: '700' },
});
