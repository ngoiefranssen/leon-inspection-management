import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, Image, Modal, Pressable, Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useUIStore } from '@/store';
import { INITIAL_PHOTO_GRID_COUNT, appendPhotoGrids, presentPhotoGrids } from '@/utils/photoGrids';
import { formatFooterDate } from '@/utils/documentFooter';
import { stampImageUri } from '@/utils/stampPhoto';
import { TimestampCamera } from '@/components/trucks/TimestampCamera';
import { photoGridTitleSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';
import type { PhotoGrid, PhotoItem } from '@/types/weighbridgeDocumentation.types';

type Props = {
  storedGrids?: PhotoGrid[];
  minimumCount?: number;
  addCount?: number;
  allowDeleteGrids?: boolean;
  padToMinimum?: boolean;
  identification?: string;
  onAllocateIndex?: () => number;
  onPreviewIndex?: () => number;
  onPersist: (grids: PhotoGrid[]) => void;
};

export function TruckPhotoGrids({
  storedGrids,
  minimumCount = INITIAL_PHOTO_GRID_COUNT,
  addCount = 1,
  allowDeleteGrids = false,
  padToMinimum = true,
  identification,
  onAllocateIndex,
  onPreviewIndex,
  onPersist,
}: Props) {
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [grids, setGrids] = useState<PhotoGrid[]>(() => (
    padToMinimum ? presentPhotoGrids(storedGrids, minimumCount) : (storedGrids ?? [])
  ));
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [titleErrors, setTitleErrors] = useState<Record<string, string>>({});
  const [photoTarget, setPhotoTarget] = useState<string | null>(null);
  const [cameraGridId, setCameraGridId] = useState<string | null>(null);
  const [previewIndex, setPreviewIndex] = useState(1);
  const [pendingDelete, setPendingDelete] = useState<PhotoGrid | null>(null);
  const gridsRef = useRef(grids);
  const draftsRef = useRef(drafts);
  const saveQueue = useRef(Promise.resolve());

  useEffect(() => {
    if (!storedGrids?.length) return;
    const next = padToMinimum ? presentPhotoGrids(storedGrids, minimumCount) : (storedGrids ?? []);
    gridsRef.current = next;
    setGrids(next);
  }, [storedGrids, minimumCount, padToMinimum]);

  const persist = (next: PhotoGrid[]) => {
    gridsRef.current = next;
    setGrids(next);
    saveQueue.current = saveQueue.current
      .catch(() => undefined)
      .then(async () => {
        if (gridsRef.current !== next) return;
        await onPersist(next);
      })
      .catch(() => showSnackbar('Impossible d\'enregistrer les grilles', 'error'));
  };

  const updateDraft = (id: string, value: string) => {
    draftsRef.current = { ...draftsRef.current, [id]: value };
    setDrafts(draftsRef.current);
  };

  const commitTitle = (grid: PhotoGrid) => {
    const parsed = validateForm(photoGridTitleSchema, { title: draftsRef.current[grid.id] ?? grid.title });
    if (!parsed.success) {
      setTitleErrors((current) => ({ ...current, [grid.id]: parsed.errors.title ?? parsed.message }));
      return;
    }
    setTitleErrors((current) => ({ ...current, [grid.id]: '' }));
    if (parsed.data.title === grid.title) return;
    const next = gridsRef.current.map((item) => (
      item.id === grid.id ? { ...item, title: parsed.data.title } : item
    ));
    persist(next);
  };

  const addGrid = () => {
    persist(appendPhotoGrids(gridsRef.current, addCount));
  };

  const deleteGrid = (grid: PhotoGrid) => {
    const next = gridsRef.current.filter((item) => item.id !== grid.id);
    setPendingDelete(null);
    persist(next);
  };

  const storePhoto = (gridId: string, photo: PhotoItem, indexNumber: number | undefined, footerStamped: boolean) => {
    const next = gridsRef.current.map((item) => (
      item.id === gridId ? { ...item, photo, indexNumber, footerStamped } : item
    ));
    persist(next);
  };

  const openCamera = () => {
    const gridId = photoTarget;
    if (!gridId) return;
    setPreviewIndex(onPreviewIndex?.() ?? 1);
    setPhotoTarget(null);
    setCameraGridId(gridId);
  };

  const pickFromLibrary = async () => {
    const gridId = photoTarget;
    setPhotoTarget(null);
    if (!gridId) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showSnackbar('Autorisez la galerie pour choisir une image', 'error');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (result.canceled || !result.assets[0]) return;
    const uploadedAt = new Date().toISOString();
    const indexNumber = onAllocateIndex?.();
    let uri = result.assets[0].uri;
    let footerStamped = false;
    try {
      const stamped = await stampImageUri(uri, uploadedAt);
      if (stamped !== uri) {
        uri = stamped;
        footerStamped = true;
      }
    } catch {
      showSnackbar('La date n\'a pas pu être incrustée sur la photo', 'error');
    }
    storePhoto(gridId, {
      id: `photo-${Date.now()}`,
      uri,
      name: 'grid-photo.jpg',
      uploadedAt,
    }, indexNumber, footerStamped);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Grilles photographiques</Text>
      <View style={styles.grid}>
        {grids.map((grid, index) => {
          const title = drafts[grid.id] ?? grid.title;
          return (
            <View key={grid.id} style={styles.cell}>
              <View style={styles.titleRow}>
                <TextInput
                  style={styles.titleInput}
                  value={title}
                  onChangeText={(value) => updateDraft(grid.id, value)}
                  onBlur={() => commitTitle(grid)}
                  placeholder="Titre"
                  placeholderTextColor={Colors.textDisabled}
                  accessibilityLabel={`Titre de ${grid.title}`}
                />
                {grid.removable ? (
                  <TouchableOpacity
                    onPress={() => setPendingDelete(grid)}
                    accessibilityRole="button"
                    accessibilityLabel={`Supprimer ${grid.title}`}
                    style={styles.deleteBtn}
                  >
                    <MaterialCommunityIcons name="close" size={16} color={Colors.error} />
                  </TouchableOpacity>
                ) : null}
              </View>
              {titleErrors[grid.id] ? <Text style={styles.errorText}>{titleErrors[grid.id]}</Text> : null}
              <TouchableOpacity
                style={styles.photoSlot}
                onPress={() => setPhotoTarget(grid.id)}
                accessibilityRole="button"
                accessibilityLabel={grid.photo ? `Remplacer la photo de ${grid.title}` : `Ajouter une photo à ${grid.title}`}
              >
                {grid.photo?.uri ? (
                  <View style={styles.photoFrame}>
                    <Image source={{ uri: grid.photo.uri }} style={styles.photo} resizeMode="cover" />
                    {index === 0 && identification ? (
                      <View style={styles.identBadge}>
                        <Text style={styles.identValue}>{`ID : ${identification}`}</Text>
                      </View>
                    ) : null}
                    <View style={styles.photoFooter}>
                      <Text style={styles.photoFooterText}>{formatFooterDate(grid.photo.uploadedAt)}</Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.emptyPhoto}>
                    <MaterialCommunityIcons name="camera-plus-outline" size={26} color={Colors.primary} />
                    <Text style={styles.emptyText}>Ajouter une photo</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
      <TouchableOpacity style={styles.addBtn} onPress={addGrid} accessibilityRole="button" accessibilityLabel={addCount > 1 ? 'Ajouter deux grilles' : 'Ajouter une grille'}>
        <MaterialCommunityIcons name="plus" size={18} color={Colors.primary} />
        <Text style={styles.addText}>{addCount > 1 ? 'Ajouter deux grilles' : 'Ajouter une grille'}</Text>
      </TouchableOpacity>

      <Modal visible={photoTarget !== null} transparent animationType="fade" onRequestClose={() => setPhotoTarget(null)}>
        <View style={styles.sheetBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setPhotoTarget(null)} accessibilityLabel="Fermer" />
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>
              {grids.find((item) => item.id === photoTarget)?.photo ? 'Remplacer la photo' : 'Photo de la grille'}
            </Text>
            <TouchableOpacity style={styles.sheetAction} onPress={openCamera} accessibilityRole="button">
              <MaterialCommunityIcons name="camera-outline" size={20} color={Colors.primary} />
              <Text style={styles.sheetActionText}>
                {grids.find((item) => item.id === photoTarget)?.photo ? 'Reprendre une photo' : 'Appareil photo'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sheetAction} onPress={() => { void pickFromLibrary(); }} accessibilityRole="button">
              <MaterialCommunityIcons name="image-outline" size={20} color={Colors.primary} />
              <Text style={styles.sheetActionText}>
                {grids.find((item) => item.id === photoTarget)?.photo ? 'Remplacer par une image' : 'Galerie'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sheetCancel} onPress={() => setPhotoTarget(null)} accessibilityRole="button">
              <Text style={styles.sheetCancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <TimestampCamera
        visible={cameraGridId !== null}
        indexNumber={previewIndex}
        onAllocateIndex={() => onAllocateIndex?.() ?? previewIndex}
        onCancel={() => setCameraGridId(null)}
        onCaptured={(captured) => {
          const gridId = cameraGridId;
          setCameraGridId(null);
          if (!gridId) return;
          storePhoto(gridId, {
            id: `photo-${Date.now()}`,
            uri: captured.uri,
            name: 'grid-photo.jpg',
            uploadedAt: captured.uploadedAt,
          }, captured.indexNumber, true);
        }}
      />

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Supprimer la grille"
        message="Cette grille et sa photo seront retirées. Les autres grilles ne changent pas."
        confirmLabel="Supprimer"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteGrid(pendingDelete)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  cardTitle: { ...Typography.titleSmall, color: Colors.textPrimary, marginBottom: Spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  cell: { width: '50%', padding: 6 },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  titleInput: {
    flex: 1,
    ...Typography.labelMedium,
    color: Colors.textPrimary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
    paddingVertical: 4,
    paddingHorizontal: 0,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' as const } : null),
  },
  deleteBtn: { padding: 4, marginLeft: 4 },
  errorText: { ...Typography.bodySmall, color: Colors.error, marginBottom: 4 },
  photoSlot: {
    height: 168,
    borderRadius: Radius.md,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceVariant,
  },
  photoFrame: { flex: 1, height: 168 },
  photo: { width: '100%', height: '100%' },
  identBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F5A623',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  identValue: { fontSize: 14, fontWeight: '800', color: '#1A237E' },
  photoFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#1C0C08',
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignItems: 'flex-end',
  },
  photoFooterText: { color: '#FFFFFF', fontSize: 10, lineHeight: 13, fontWeight: '600' },
  emptyPhoto: {
    flex: 1,
    height: 168,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    borderRadius: Radius.md,
    gap: 4,
  },
  emptyText: { ...Typography.labelSmall, color: Colors.primary, textAlign: 'center' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  addText: { ...Typography.labelLarge, color: Colors.primary },
  sheetBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(13,13,43,0.45)' },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.bottomSheet,
    borderTopRightRadius: Radius.bottomSheet,
    padding: Spacing.xl,
    paddingBottom: Spacing['3xl'],
  },
  sheetTitle: { ...Typography.titleMedium, color: Colors.textPrimary, marginBottom: Spacing.sm },
  sheetAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  sheetActionText: { ...Typography.bodyLarge, color: Colors.textPrimary },
  sheetCancel: { alignItems: 'center', marginTop: Spacing.md, paddingVertical: Spacing.sm },
  sheetCancelText: { ...Typography.labelLarge, color: Colors.textSecondary },
});
