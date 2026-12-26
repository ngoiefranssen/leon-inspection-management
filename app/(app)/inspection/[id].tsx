import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { FormInput, AppButton } from '@/components/forms/FormInput';
import { CommentField } from '@/components/forms/CommentField';
import { SkeletonCard, ErrorState } from '@/components/feedback/States';
import { InspectionService } from '@/services/inspection.service';
import { useUIStore } from '@/store';
import { format } from 'date-fns';
import { inspectionRecordSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';

export default function InspectionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const [sealNumber, setSealNumber] = useState('');
  const [subLotNumber, setSubLotNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [comment, setComment] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const { data: inspection, isLoading, isError } = useQuery({
    queryKey: ['inspection', id],
    queryFn: () => InspectionService.getById(id),
    enabled: !!id,
  });

  const addRecordMutation = useMutation({
    mutationFn: InspectionService.addRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspection', id] });
      setSealNumber('');
      setSubLotNumber('');
      setNotes('');
      setComment('');
      setPhotoUri(null);
      showSnackbar('Record added successfully', 'success');
    },
    onError: () => showSnackbar('Failed to add record', 'error'),
  });

  const completeMutation = useMutation({
    mutationFn: () => InspectionService.complete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspection', id] });
      queryClient.invalidateQueries({ queryKey: ['inspections'] });
      showSnackbar('Inspection completed', 'success');
    },
  });

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      showSnackbar('Camera permission is required', 'error');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleAddRecord = () => {
    const parsed = validateForm(inspectionRecordSchema, { sealNumber, subLotNumber, photoUri, comment });
    if (!parsed.success) {
      showSnackbar(parsed.message, 'error');
      return;
    }
    addRecordMutation.mutate({
      inspectionId: id,
      sealNumber: parsed.data.sealNumber,
      subLotNumber: parsed.data.subLotNumber,
      photo: { id: `p-${Date.now()}`, uri: parsed.data.photoUri, name: 'photo.jpg' },
      notes: [notes, parsed.data.comment].filter(Boolean).join('\n'),
    });
  };

  if (isLoading) return <View style={styles.root}><SkeletonCard lines={8} /></View>;
  if (isError || !inspection) return <ErrorState message="Inspection not found" />;

  const isCompleted = inspection.status === 'completed';

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Inspection {isCompleted ? '(Done)' : ''}</Text>
          <View style={{ width: 24 }} />
        </View>
        <Text style={styles.truckText}>{inspection.truckNumber} • {inspection.totalRecords} records</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        
        {/* ADD RECORD FORM (only if not completed) */}
        {!isCompleted && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Add New Record</Text>
            
            <View style={styles.photoSection}>
              {photoUri ? (
                <View style={styles.photoPreviewBox}>
                  <Image source={{ uri: photoUri }} style={styles.photoPreview} />
                  <TouchableOpacity style={styles.photoRemoveBtn} onPress={() => setPhotoUri(null)}>
                    <MaterialCommunityIcons name="close" size={20} color={Colors.textInverse} />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={styles.photoPlaceholder} onPress={takePhoto}>
                  <MaterialCommunityIcons name="camera-plus" size={36} color={Colors.primary} />
                  <Text style={styles.photoText}>Tap to take photo</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1 }}><FormInput label="Seal Number" value={sealNumber} onChangeText={setSealNumber} placeholder="SL-123" /></View>
              <View style={{ flex: 1 }}><FormInput label="Sub-Lot Number" value={subLotNumber} onChangeText={setSubLotNumber} placeholder="LOT-A" /></View>
            </View>
            <FormInput label="Notes (optional)" value={notes} onChangeText={setNotes} placeholder="Observations..." />
            <CommentField value={comment} onChangeText={setComment} />
            
            <AppButton label="Save Record" onPress={handleAddRecord} loading={addRecordMutation.isPending} icon="content-save" />
          </View>
        )}

        {/* RECORDS LIST */}
        <Text style={styles.sectionTitle}>Saved Records ({inspection.totalRecords})</Text>
        {inspection.records.length === 0 ? (
          <Text style={styles.emptyText}>No records added yet.</Text>
        ) : (
          inspection.records.map((r, i) => (
            <View key={r.id} style={styles.recordCard}>
              <View style={styles.recordHeader}>
                <Text style={styles.recordTitle}>Record #{i + 1}</Text>
                <Text style={styles.recordTime}>{format(new Date(r.createdAt), 'HH:mm')}</Text>
              </View>
              <View style={styles.recordContent}>
                <Image source={{ uri: r.photo.uri }} style={styles.recordImg} />
                <View style={styles.recordData}>
                  <Text style={styles.dataLabel}>Seal Number:</Text>
                  <Text style={styles.dataValue}>{r.sealNumber}</Text>
                  <View style={{ height: 4 }} />
                  <Text style={styles.dataLabel}>Sub-Lot Number:</Text>
                  <Text style={styles.dataValue}>{r.subLotNumber}</Text>
                </View>
              </View>
            </View>
          ))
        )}

        {/* FINISH BUTTON */}
        {!isCompleted && inspection.totalRecords > 0 && (
          <AppButton 
            label="Complete Inspection" 
            onPress={() => {
              Alert.alert('Complete Inspection', 'Are you sure you want to finish this inspection? You will not be able to add more records.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Complete', onPress: () => completeMutation.mutate() }
              ]);
            }} 
            variant="secondary" 
            style={{ marginTop: Spacing.xl }} 
            loading={completeMutation.isPending}
          />
        )}
        
        <View style={{ height: Spacing['3xl'] }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base, alignItems: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  truckText: { ...Typography.bodyMedium, color: 'rgba(255,255,255,0.8)', marginTop: Spacing.sm },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.base },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.card, padding: Spacing.base, ...Shadows.card, borderWidth: 1, borderColor: Colors.cardBorder, marginBottom: Spacing.lg },
  sectionTitle: { ...Typography.titleMedium, color: Colors.textPrimary, marginBottom: Spacing.sm },
  row: { flexDirection: 'row', gap: Spacing.sm },
  photoSection: { marginBottom: Spacing.md },
  photoPlaceholder: { height: 120, backgroundColor: Colors.surfaceVariant, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: Colors.primary, borderStyle: 'dashed' },
  photoText: { ...Typography.bodyMedium, color: Colors.primary, marginTop: Spacing.xs },
  photoPreviewBox: { height: 200, borderRadius: Radius.md, overflow: 'hidden', position: 'relative' },
  photoPreview: { width: '100%', height: '100%', resizeMode: 'cover' },
  photoRemoveBtn: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.6)', padding: 6, borderRadius: 16 },
  emptyText: { ...Typography.bodyMedium, color: Colors.textSecondary, textAlign: 'center', marginVertical: Spacing.xl },
  recordCard: { backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.outlineVariant },
  recordHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  recordTitle: { ...Typography.titleSmall, color: Colors.textPrimary },
  recordTime: { ...Typography.labelSmall, color: Colors.textTertiary },
  recordContent: { flexDirection: 'row', gap: Spacing.md },
  recordImg: { width: 80, height: 80, borderRadius: Radius.sm, backgroundColor: Colors.surfaceVariant },
  recordData: { flex: 1, justifyContent: 'center' },
  dataLabel: { ...Typography.labelSmall, color: Colors.textSecondary },
  dataValue: { ...Typography.titleSmall, color: Colors.textPrimary },
});
