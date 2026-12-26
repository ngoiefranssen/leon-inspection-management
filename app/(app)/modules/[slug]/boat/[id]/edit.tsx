import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Colors, Spacing, Typography } from '@/theme';
import { BoatForm, type BoatFormValue } from '@/components/boat/BoatForm';
import { ErrorState, SkeletonCard } from '@/components/feedback/States';
import { isBoatSlug } from '@/boat/module';
import { canonicalOperationSlug } from '@/utils/operationSlug';
import { BoatService } from '@/services/boat.service';
import { useUIStore } from '@/store';

function param(value: string | string[] | undefined) {
  return typeof value === 'string' ? value : value?.[0];
}

export default function EditBoatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug: string; id: string }>();
  const slug = canonicalOperationSlug(param(params.slug));
  const id = param(params.id);
  const allowed = isBoatSlug(slug);
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['boat', id],
    queryFn: () => BoatService.getById(id ?? ''),
    enabled: allowed && !!id,
  });

  const mutation = useMutation({
    mutationFn: (value: BoatFormValue) => {
      if (!id) throw new Error('Dossier bateau introuvable');
      return BoatService.update(id, value);
    },
    onSuccess: (record) => {
      queryClient.setQueryData(['boat', record.id], record);
      queryClient.invalidateQueries({ queryKey: ['boats', record.slug] });
      showSnackbar('Dossier bateau modifié', 'success');
      router.back();
    },
    onError: () => showSnackbar('Impossible de modifier le dossier bateau', 'error'),
  });

  if (!allowed || !id) {
    return <ErrorState message="Ce module n'est pas un dossier bateau" onRetry={() => router.back()} />;
  }
  if (isLoading) return <View style={styles.root}><SkeletonCard lines={4} /></View>;
  if (isError || !data || data.slug !== slug) {
    return <ErrorState message="Dossier bateau introuvable" onRetry={() => router.back()} />;
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Modifier</Text>
            <Text style={styles.headerSub}>{data.bp}</Text>
          </View>
        </View>
      </LinearGradient>
      <BoatForm
        initialBp={data.bp}
        initialStatus={data.status}
        initialComment={data.comment}
        submitLabel="Modifier"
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
});
