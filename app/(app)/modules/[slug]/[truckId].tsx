import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Colors, Typography, Spacing, Radius } from '@/theme';
import { TruckPhotoGrids } from '@/components/trucks/TruckPhotoGrids';
import { CommentField } from '@/components/forms/CommentField';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { ErrorState, SkeletonCard } from '@/components/feedback/States';
import { findOperation } from '@/navigation/operationsMenu';
import { TruckService } from '@/services/truck.service';
import { WeighbridgeDocumentationService } from '@/services/weighbridgeDocumentation.service';
import { useUIStore } from '@/store';
import { presentPhotoGrids } from '@/utils/photoGrids';
import { confirmDossierSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';
import type { WeighbridgeDossier } from '@/types/weighbridgeDocumentation.types';

import { defaultPhotoGridCount, dossierSiteName, isDossierSlug, isLoadingSlug } from '@/weighbridge/rules';
import { LoadingRegistrationForm } from '@/components/loading/LoadingRegistrationForm';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { buildTruckReference } from '@/utils/truckReference';
import { canonicalOperationSlug } from '@/utils/operationSlug';

function param(value: string | string[] | undefined) {
  return typeof value === 'string' ? value : value?.[0];
}

export default function WeighbridgeDocumentationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug: string; truckId: string }>();
  const slug = canonicalOperationSlug(param(params.slug));
  const truckId = param(params.truckId);
  const allowed = isDossierSlug(slug);
  const minimumGrids = defaultPhotoGridCount(slug);
  const operation = findOperation(slug);
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [askConfirm, setAskConfirm] = useState(false);
  const [comment, setComment] = useState('');

  const { data: truck, isLoading, isError } = useQuery({
    queryKey: ['truck', truckId],
    queryFn: () => TruckService.getById(truckId ?? ''),
    enabled: allowed && !!truckId,
  });

  const [dossier, setDossier] = useState<WeighbridgeDossier | null>(() => (
    allowed && slug && truckId ? WeighbridgeDocumentationService.get(slug, truckId) : null
  ));

  useEffect(() => {
    if (!allowed || !slug || !truckId) return;
    const current = WeighbridgeDocumentationService.get(slug, truckId);
    setComment(current.comment ?? '');
    const missing = current.photoGrids.some((grid) => grid.photo && grid.indexNumber == null);
    if (!missing) {
      setDossier(current);
      return;
    }
    const photoGrids = current.photoGrids.map((grid) => (
      grid.photo && grid.indexNumber == null
        ? { ...grid, indexNumber: WeighbridgeDocumentationService.allocateIndex(slug) }
        : grid
    ));
    setDossier(WeighbridgeDocumentationService.saveGrids(slug, truckId, photoGrids));
  }, [allowed, slug, truckId]);

  if (!allowed || !slug || !truckId) {
    return <ErrorState message="Ce module n'a pas de dossier photographique" onRetry={() => router.back()} />;
  }
  if (isLoading) return <View style={styles.root}><SkeletonCard lines={6} /></View>;
  if (isError || !truck || !dossier) return <ErrorState message="Camion introuvable" onRetry={() => router.back()} />;

  if (isLoadingSlug(slug)) {
    return <LoadingTruckForm slug={slug} truckId={truckId} />;
  }

  const confirmed = Boolean(dossier.confirmedAt);

  const requestConfirm = () => {
    const grids = presentPhotoGrids(dossier.photoGrids, minimumGrids);
    const parsed = validateForm(confirmDossierSchema, {
      grids: grids.map((grid) => ({ title: grid.title, photoUri: grid.photo?.uri ?? '' })),
      comment,
    });
    if (!parsed.success) {
      showSnackbar(parsed.message, 'error');
      return;
    }
    setAskConfirm(true);
  };

  const confirmDossier = () => {
    WeighbridgeDocumentationService.saveComment(slug, truckId, comment);
    const result = WeighbridgeDocumentationService.confirm(slug, truckId, minimumGrids);
    setAskConfirm(false);
    if (!result.ok) {
      showSnackbar(result.message, 'error');
      return;
    }
    setDossier(result.dossier);
    showSnackbar('Dossier confirmé. Le camion est dans SUCCESS.', 'success');
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Go back">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle} numberOfLines={1}>{`ID : ${truck.truckNumber}`}</Text>
            <Text style={styles.headerSub}>{operation?.label ?? slug} · {confirmed ? 'SUCCESS' : 'IN TRANSIT'}</Text>
          </View>
        </View>
      </LinearGradient>
      <ScrollView contentContainerStyle={styles.content}>
        <TruckPhotoGrids
          storedGrids={dossier.photoGrids}
          minimumCount={minimumGrids}
          identification={truck.truckNumber}
          onAllocateIndex={() => WeighbridgeDocumentationService.allocateIndex(slug)}
          onPreviewIndex={() => WeighbridgeDocumentationService.peekIndex(slug)}
          onPersist={async (photoGrids) => {
            setDossier(WeighbridgeDocumentationService.saveGrids(slug, truckId, photoGrids));
          }}
        />
        <CommentField
          value={comment}
          onChangeText={(value) => {
            setComment(value);
            if (slug && truckId) {
              setDossier(WeighbridgeDocumentationService.saveComment(slug, truckId, value));
            }
          }}
        />
        <View style={styles.confirmCard}>
          <Text style={styles.confirmHelp}>
            {confirmed
              ? 'Le dossier photographique est confirmé. Remplir les grilles ne déplace pas le camion : seule cette confirmation l’a fait passer dans SUCCESS.'
              : 'Le camion reste dans IN TRANSIT tant que vous n’avez pas confirmé que toutes les grilles contiennent leurs photos.'}
          </Text>
          <TouchableOpacity
            style={[styles.confirmBtn, confirmed && styles.confirmBtnDone]}
            onPress={requestConfirm}
            disabled={confirmed}
            accessibilityRole="button"
            accessibilityLabel="CONFIRMER LE DOSSIER COMPLET"
          >
            <Text style={styles.confirmText}>{confirmed ? 'DOSSIER CONFIRMÉ' : 'CONFIRMER LE DOSSIER COMPLET'}</Text>
          </TouchableOpacity>
        </View>
        <ConfirmDialog
          visible={askConfirm}
          title="Confirmer le dossier complet"
          message={`Le camion quittera IN TRANSIT et apparaîtra dans SUCCESS pour ${dossierSiteName(slug) === 'offloading' ? 'cet offloading' : `ce ${dossierSiteName(slug)}`} uniquement.`}
          confirmLabel="Confirmer"
          onCancel={() => setAskConfirm(false)}
          onConfirm={confirmDossier}
        />
      </ScrollView>
    </View>
  );
}

function LoadingTruckForm({ slug, truckId }: { slug: string; truckId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const operation = findOperation(slug);
  const { data: truck, isLoading, isError } = useQuery({
    queryKey: ['truck', truckId],
    queryFn: () => TruckService.getById(truckId),
  });
  const dossier = WeighbridgeDocumentationService.get(slug, truckId);

  const mutation = useMutation({
    mutationFn: async (value: { klot: string; trailerNumber: string; truckPhoto: string; comment: string; photoGrids: WeighbridgeDossier['photoGrids'] }) => {
      if (!truck) throw new Error('Camion introuvable');
      const truckNumber = buildTruckReference(value.trailerNumber, truck.registrationDate);
      const photoChanged = value.truckPhoto !== truck.truckPhoto?.uri;
      const updated = await TruckService.update(truckId, {
        klot: value.klot,
        comment: value.comment,
        trailerNumber: truckNumber.split('.')[0],
        truckNumber,
        truckPhoto: photoChanged
          ? {
            id: `photo-${Date.now()}`,
            uri: value.truckPhoto,
            name: 'truck-photo.jpg',
            uploadedAt: new Date().toISOString(),
          }
          : truck.truckPhoto,
      });
      WeighbridgeDocumentationService.saveGrids(slug, truckId, value.photoGrids);
      return updated;
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['trucks'] });
      queryClient.invalidateQueries({ queryKey: ['truck', truckId] });
      showSnackbar(updated.truckNumber, 'success');
      router.back();
    },
    onError: () => showSnackbar('Impossible de modifier le truck', 'error'),
  });

  if (isLoading) return <View style={styles.root}><SkeletonCard lines={6} /></View>;
  if (isError || !truck) return <ErrorState message="Camion introuvable" onRetry={() => router.back()} />;

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Modifier</Text>
            <Text style={styles.headerSub}>{operation?.label ?? slug} · {truck.truckNumber}</Text>
          </View>
        </View>
      </LinearGradient>
      <LoadingRegistrationForm
        initialKlot={truck.klot ?? ''}
        initialTruckNumber={truck.trailerNumber}
        initialPhoto={truck.truckPhoto?.uri ?? ''}
        initialComment={truck.comment ?? ''}
        initialGrids={dossier.photoGrids}
        submitLabel="Modifier"
        pendingLabel="Modification…"
        pending={mutation.isPending}
        onSubmit={(value) => mutation.mutate(value)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerText: { flex: 1 },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  headerSub: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.75)' },
  content: { padding: Spacing.base, paddingBottom: 120 },
  confirmCard: { marginTop: Spacing.sm },
  confirmHelp: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.sm },
  confirmBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  confirmBtnDone: { backgroundColor: Colors.success },
  confirmText: { ...Typography.labelLarge, color: Colors.textInverse },
});
