import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { AppButton, FormInput } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { DateFilterField } from '@/components/forms/DateFilterField';
import { absenceSchema, LEAVE_TYPES } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';
import { LEAVE_TYPE_LABEL, type LeaveType, type StaffingMaintained } from '@/store/absenceStore';
import { useAuthStore } from '@/store';
import { inclusiveLeaveDays, nextDateKey } from '@/utils/leaveDays';

export type AbsenceFormValue = {
  fullName: string;
  employeeId: string;
  jobTitle: string;
  department: string;
  team: string;
  site: string;
  supervisor: string;
  emergencyPhone: string;
  leaveType: LeaveType;
  leaveTypeOther: string;
  startDate: string;
  endDate: string;
  returnDate: string;
  totalDays: number;
  balanceBefore: number;
  balanceAfter: number;
  replacementName: string;
  replacementRole: string;
  staffingMaintained: StaffingMaintained;
  staffingPresent: number;
  staffingTotal: number;
  transferredWork: string;
  handoverDate: string;
  replacementVisa: string;
  certified: boolean;
  comment: string;
};

type Props = {
  onSubmit: (value: AbsenceFormValue) => void;
};

function SectionTitle({ title }: { title: string }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

export function AbsenceForm({ onSubmit }: Props) {
  const user = useAuthStore((s) => s.user);
  const [fullName, setFullName] = useState(user ? `${user.firstName} ${user.lastName}` : '');
  const [employeeId, setEmployeeId] = useState(user?.id ?? '');
  const [jobTitle, setJobTitle] = useState(user?.roleName ?? '');
  const [department, setDepartment] = useState(user?.departmentName ?? '');
  const [team, setTeam] = useState('');
  const [site, setSite] = useState(user?.warehouseName ?? '');
  const [supervisor, setSupervisor] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState(user?.phone ?? '');
  const [leaveType, setLeaveType] = useState<LeaveType | ''>('');
  const [leaveTypeOther, setLeaveTypeOther] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [balanceBefore, setBalanceBefore] = useState('');
  const [balanceAfter, setBalanceAfter] = useState('');
  const [replacementName, setReplacementName] = useState('');
  const [replacementRole, setReplacementRole] = useState('');
  const [staffingMaintained, setStaffingMaintained] = useState<StaffingMaintained | ''>('');
  const [staffingPresent, setStaffingPresent] = useState('');
  const [staffingTotal, setStaffingTotal] = useState('');
  const [transferredWork, setTransferredWork] = useState('');
  const [handoverDate, setHandoverDate] = useState('');
  const [replacementVisa, setReplacementVisa] = useState('');
  const [certified, setCertified] = useState(false);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalDays = useMemo(() => inclusiveLeaveDays(startDate, endDate), [startDate, endDate]);

  useEffect(() => {
    if (endDate) setReturnDate((current) => current || nextDateKey(endDate));
  }, [endDate]);

  useEffect(() => {
    const before = Number(balanceBefore.replace(',', '.'));
    if (!Number.isNaN(before) && totalDays > 0) {
      setBalanceAfter(String(Math.max(0, before - totalDays)));
    }
  }, [balanceBefore, totalDays]);

  const handleSubmit = () => {
    const parsed = validateForm(absenceSchema, {
      fullName,
      employeeId,
      jobTitle,
      department,
      team,
      site,
      supervisor,
      emergencyPhone,
      leaveType,
      leaveTypeOther,
      startDate,
      endDate,
      returnDate,
      totalDays: totalDays > 0 ? String(totalDays) : '',
      balanceBefore,
      balanceAfter,
      replacementName,
      replacementRole,
      staffingMaintained,
      staffingPresent,
      staffingTotal,
      transferredWork,
      handoverDate,
      replacementVisa,
      certified,
      comment,
    });
    if (!parsed.success) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    onSubmit(parsed.data);
  };

  const clearError = (key: string) => setErrors((current) => ({ ...current, [key]: '' }));

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.docTitle}>Fiche de planification et de demande de congés</Text>
      <Text style={styles.docSub}>LH-IS-005-2026 · À soumettre au moins 7 jours avant le départ pour un congé annuel.</Text>

      <SectionTitle title="1. Identification du collaborateur & affectation d’équipe" />
      <FormInput label="Nom & Prénom(s) *" value={fullName} onChangeText={(value) => { setFullName(value); clearError('fullName'); }} error={errors.fullName} />
      <FormInput label="Matricule / ID *" value={employeeId} onChangeText={(value) => { setEmployeeId(value); clearError('employeeId'); }} error={errors.employeeId} />
      <FormInput label="Fonction / Poste *" value={jobTitle} onChangeText={(value) => { setJobTitle(value); clearError('jobTitle'); }} error={errors.jobTitle} />
      <FormInput label="Département / Service *" value={department} onChangeText={(value) => { setDepartment(value); clearError('department'); }} error={errors.department} />
      <FormInput label="Équipe / Brigade *" value={team} onChangeText={(value) => { setTeam(value); clearError('team'); }} error={errors.team} />
      <FormInput label="Site / Affectation *" value={site} onChangeText={(value) => { setSite(value); clearError('site'); }} error={errors.site} />
      <FormInput label="Chef d’Équipe / Superviseur *" value={supervisor} onChangeText={(value) => { setSupervisor(value); clearError('supervisor'); }} error={errors.supervisor} />
      <FormInput
        label="Contact d’urgence (Tél) *"
        value={emergencyPhone}
        onChangeText={(value) => { setEmergencyPhone(value); clearError('emergencyPhone'); }}
        keyboardType="phone-pad"
        error={errors.emergencyPhone}
      />

      <SectionTitle title="2. Nature du congé & calendrier prévisionnel" />
      <Text style={[styles.fieldLabel, errors.leaveType ? { color: Colors.error } : null]}>Nature du congé *</Text>
      <View style={styles.chipWrap}>
        {LEAVE_TYPES.map((type) => {
          const selected = leaveType === type;
          return (
            <TouchableOpacity
              key={type}
              style={[styles.chip, selected && styles.chipActive]}
              onPress={() => { setLeaveType(type); clearError('leaveType'); }}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={LEAVE_TYPE_LABEL[type]}
            >
              <Text style={[styles.chipText, selected && styles.chipTextActive]}>{LEAVE_TYPE_LABEL[type]}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {errors.leaveType ? <Text style={styles.errorText}>{errors.leaveType}</Text> : null}
      {leaveType === 'other' ? (
        <FormInput
          label="Autre (préciser) *"
          value={leaveTypeOther}
          onChangeText={(value) => { setLeaveTypeOther(value); clearError('leaveTypeOther'); }}
          error={errors.leaveTypeOther}
        />
      ) : null}

      <DateFilterField label="Date de début (inclus) *" value={startDate} onChange={(value) => { setStartDate(value); clearError('startDate'); }} allowClear={false} emptyLabel="Choisir une date" style={styles.dateField} />
      {errors.startDate ? <Text style={styles.errorText}>{errors.startDate}</Text> : null}
      <DateFilterField label="Date de fin (inclus) *" value={endDate} onChange={(value) => { setEndDate(value); clearError('endDate'); }} allowClear={false} emptyLabel="Choisir une date" style={styles.dateField} />
      {errors.endDate ? <Text style={styles.errorText}>{errors.endDate}</Text> : null}
      <DateFilterField label="Date de reprise du travail *" value={returnDate} onChange={(value) => { setReturnDate(value); clearError('returnDate'); }} allowClear={false} emptyLabel="Choisir une date" style={styles.dateField} />
      {errors.returnDate ? <Text style={styles.errorText}>{errors.returnDate}</Text> : null}

      <FormInput label="Nombre total de jours *" value={totalDays > 0 ? String(totalDays) : ''} onChangeText={() => undefined} editable={false} error={errors.totalDays} />
      <FormInput
        label="Solde acquis avant congé (jours) *"
        value={balanceBefore}
        onChangeText={(value) => { setBalanceBefore(value); clearError('balanceBefore'); }}
        keyboardType="numeric"
        error={errors.balanceBefore}
      />
      <FormInput
        label="Solde restant après congé (jours) *"
        value={balanceAfter}
        onChangeText={(value) => { setBalanceAfter(value); clearError('balanceAfter'); }}
        keyboardType="numeric"
        error={errors.balanceAfter}
      />

      <SectionTitle title="3. Organisation de l’équipe, remplacement & continuité" />
      <FormInput label="Intérimaire / Remplaçant *" value={replacementName} onChangeText={(value) => { setReplacementName(value); clearError('replacementName'); }} error={errors.replacementName} />
      <FormInput label="Fonction & Équipe *" value={replacementRole} onChangeText={(value) => { setReplacementRole(value); clearError('replacementRole'); }} error={errors.replacementRole} />
      <Text style={[styles.fieldLabel, errors.staffingMaintained ? { color: Colors.error } : null]}>Effectif d’équipe maintenu *</Text>
      <View style={styles.choiceRow}>
        {([
          { value: 'yes' as const, label: 'Oui (effectif suffisant assuré)' },
          { value: 'no' as const, label: 'Non (renfort nécessaire)' },
        ]).map((option) => {
          const selected = staffingMaintained === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              style={[styles.choice, selected && styles.chipActive]}
              onPress={() => { setStaffingMaintained(option.value); clearError('staffingMaintained'); }}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.chipText, selected && styles.chipTextActive]}>{option.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {errors.staffingMaintained ? <Text style={styles.errorText}>{errors.staffingMaintained}</Text> : null}
      <FormInput label="Effectif présent *" value={staffingPresent} onChangeText={(value) => { setStaffingPresent(value); clearError('staffingPresent'); }} keyboardType="numeric" error={errors.staffingPresent} />
      <FormInput label="Effectif total équipe *" value={staffingTotal} onChangeText={(value) => { setStaffingTotal(value); clearError('staffingTotal'); }} keyboardType="numeric" error={errors.staffingTotal} />
      <FormInput
        label="Dossiers / Opérations transférés à l’équipe *"
        value={transferredWork}
        onChangeText={(value) => { setTransferredWork(value); clearError('transferredWork'); }}
        multiline
        numberOfLines={3}
        error={errors.transferredWork}
      />
      <DateFilterField label="Passation effectuée le *" value={handoverDate} onChange={(value) => { setHandoverDate(value); clearError('handoverDate'); }} allowClear={false} emptyLabel="Choisir une date" style={styles.dateField} />
      {errors.handoverDate ? <Text style={styles.errorText}>{errors.handoverDate}</Text> : null}
      <FormInput label="Visa du Remplaçant" value={replacementVisa} onChangeText={setReplacementVisa} placeholder="Facultatif" />

      <SectionTitle title="4. Circuit de validation & approbation" />
      <TouchableOpacity
        style={styles.checkRow}
        onPress={() => { setCertified((value) => !value); clearError('certified'); }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: certified }}
      >
        <MaterialCommunityIcons
          name={certified ? 'checkbox-marked' : 'checkbox-blank-outline'}
          size={22}
          color={errors.certified ? Colors.error : Colors.primary}
        />
        <Text style={styles.checkText}>
          Lu et certifié exact. Engagement de reprise à la date prévue.
        </Text>
      </TouchableOpacity>
      {errors.certified ? <Text style={styles.errorText}>{errors.certified}</Text> : null}
      <Text style={styles.hint}>L’avis du chef d’équipe et la validation RH / Direction se font ensuite dans la liste des demandes.</Text>
      <CommentField value={comment} onChangeText={setComment} />
      <AppButton label="Soumettre la demande" onPress={handleSubmit} icon="send" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { maxHeight: 560 },
  content: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.base },
  docTitle: { ...Typography.titleSmall, color: Colors.textPrimary, marginTop: Spacing.sm },
  docSub: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.sm },
  sectionTitle: {
    ...Typography.labelLarge,
    color: Colors.textInverse,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  fieldLabel: { ...Typography.labelMedium, color: Colors.textSecondary, marginBottom: Spacing.xs },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginBottom: Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceVariant,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { ...Typography.labelSmall, color: Colors.textSecondary },
  chipTextActive: { color: Colors.textInverse },
  choiceRow: { gap: Spacing.xs, marginBottom: Spacing.sm },
  choice: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceVariant,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  dateField: { paddingHorizontal: 0, paddingVertical: Spacing.xs, borderBottomWidth: 0, backgroundColor: 'transparent' },
  errorText: { ...Typography.bodySmall, color: Colors.error, marginBottom: Spacing.sm },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, marginBottom: Spacing.sm },
  checkText: { ...Typography.bodyMedium, color: Colors.textPrimary, flex: 1 },
  hint: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.sm },
});
