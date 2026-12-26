import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { TruckPhotoGrids } from '@/components/trucks/TruckPhotoGrids';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { ErrorState, SkeletonCard } from '@/components/feedback/States';
import { findOperation } from '@/navigation/operationsMenu';
import { isSamplingSlug, labelForSamplingType, SAMPLING_GRID_COUNT } from '@/sampling/module';
import { canonicalOperationSlug } from '@/utils/operationSlug';
import { SamplingService } from '@/services/sampling.service';
import { useUIStore } from '@/store';
import type { PhotoGrid } from '@/types/weighbridgeDocumentation.types';

function param(value: string | string[] | undefined) {
  return typeof value === 'string' ? value : value?.[0];
}

export default function SamplingDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug: string; id: string }>();
  const slug = canonicalOperationSlug(param(params.slug));
  const id = param(params.id);
  const allowed = isSamplingSlug(slug);
  const operation = findOperation(slug);
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const [askDelete, setAskDelete] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['sampling', id],
    queryFn: () => SamplingService.getById(id ?? ''),
    enabled: allowed && !!id,
  });

  const savePhotos = useMutation({
    mutationFn: (photoGrids: PhotoGrid[]) => SamplingService.update(data?.id ?? '', {
      sampleNumber: data?.sampleNumber ?? '',
      samplingType: data?.samplingType ?? 'mnn',
      boatName: data?.boatName ?? '',
      totalWeight: data?.totalWeight ?? 0,
      comment: data?.comment ?? '',
      photoGrids,
    }),
    onSuccess: (record) => {
      queryClient.setQueryData(['sampling', record.id], record);
      queryClient.invalidateQueries({ queryKey: ['samplings', record.slug] });
    },
    onError: () => showSnackbar('Impossible d\'enregistrer la photo', 'error'),
  });

  const remove = useMutation({
    mutationFn: () => SamplingService.delete(id ?? ''),
    onSuccess: () => {
      if (allowed) queryClient.invalidateQueries({ queryKey: ['samplings', slug] });
      showSnackbar('Échantillon supprimé', 'success');
      router.back();
    },
    onError: () => showSnackbar('Impossible de supprimer l\'échantillon', 'error'),
  });

  if (!allowed || !id) {
    return <ErrorState message="Ce module n'est pas un sampling" onRetry={() => router.back()} />;
  }
  if (isLoading) return <View style={styles.root}><SkeletonCard lines={5} /></View>;
  if (isError || !data || data.slug !== slug) {
    return <ErrorState message="Échantillon introuvable" onRetry={refetch} />;
  }

  const registered = new Date(data.registeredAt).toLocaleString('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  const displayTitle = data.sampleNumber || data.boatName || operation?.label || slug;

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle} numberOfLines={1}>{displayTitle}</Text>
            <Text style={styles.headerSub}>{operation?.label ?? slug} · {registered}</Text>
          </View>
        </View>
      </LinearGradient>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.metaCard}>
          <Text style={styles.metaLabel}>Type sampling</Text>
          <Text style={styles.metaValue}>{labelForSamplingType(data.samplingType)}</Text>
          <Text style={styles.metaLabel}>Name Boat</Text>
          <Text style={styles.metaValue}>{data.boatName || '—'}</Text>
          <Text style={styles.metaLabel}>Poids total Sampling</Text>
          <Text style={styles.metaValue}>{data.totalWeight ? `${data.totalWeight} kg` : '—'}</Text>
          {data.comment ? (
            <>
              <Text style={styles.metaLabel}>Commentaire</Text>
              <Text style={styles.metaValue}>{data.comment}</Text>
            </>
          ) : null}
        </View>
        <Text style={styles.help}>Si la photo est mal prise, appuyez dessus et choisissez « Reprendre une photo ».</Text>
        <TruckPhotoGrids
          storedGrids={data.photoGrids}
          minimumCount={SAMPLING_GRID_COUNT}
          allowDeleteGrids
          identification={data.sampleNumber || data.boatName || undefined}
          onPersist={async (photoGrids) => {
            savePhotos.mutate(photoGrids);
          }}
        />
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => router.push(`/modules/${slug}/sample/${id}/edit` as never)}
          accessibilityRole="button"
          accessibilityLabel="Modifier"
        >
          <MaterialCommunityIcons name="pencil" size={18} color={Colors.primary} />
          <Text style={styles.editText}>Modifier</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => setAskDelete(true)}
          accessibilityRole="button"
          accessibilityLabel="Supprimer"
        >
          <MaterialCommunityIcons name="delete" size={18} color={Colors.error} />
          <Text style={styles.deleteText}>Supprimer</Text>
        </TouchableOpacity>
      </ScrollView>
      <ConfirmDialog
        visible={askDelete}
        title="Supprimer l'échantillon"
        message={`Supprimer ${displayTitle} ? Cette action est définitive.`}
        confirmLabel={remove.isPending ? 'Suppression…' : 'Supprimer'}
        onCancel={() => setAskDelete(false)}
        onConfirm={() => remove.mutate()}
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
  help: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.sm },
  metaCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.base,
    marginBottom: Spacing.base,
  },
  metaLabel: { ...Typography.labelSmall, color: Colors.textTertiary, marginTop: Spacing.xs },
  metaValue: { ...Typography.bodyMedium, color: Colors.textPrimary },
  editBtn: {
    marginTop: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: Radius.full,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
  },
  editText: { ...Typography.labelLarge, color: Colors.primary },
  deleteBtn: {
    marginTop: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
  },
  deleteText: { ...Typography.labelLarge, color: Colors.error },
});
