import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Colors, Spacing, Typography } from '@/theme';
import { SamplingForm } from '@/components/sampling/SamplingForm';
import { ErrorState } from '@/components/feedback/States';
import { findOperation } from '@/navigation/operationsMenu';
import { isSamplingSlug } from '@/sampling/module';
import { isEmbarquementSlug } from '@/embarquement/module';
import { isDamageSlug } from '@/damage/module';
import { isBoatSlug } from '@/boat/module';
import { canonicalOperationSlug } from '@/utils/operationSlug';
import { SamplingService } from '@/services/sampling.service';
import { EmbarquementService } from '@/services/embarquement.service';
import { EmbarquementForm, type EmbarquementFormValue } from '@/components/embarquement/EmbarquementForm';
import { DamageService } from '@/services/damage.service';
import { DamageForm, type DamageFormValue } from '@/components/damage/DamageForm';
import { BoatService } from '@/services/boat.service';
import { BoatForm, type BoatFormValue } from '@/components/boat/BoatForm';
import { useUIStore } from '@/store';
import { LoadingRegistrationForm } from '@/components/loading/LoadingRegistrationForm';
import { TruckService } from '@/services/truck.service';
import { WeighbridgeDocumentationService } from '@/services/weighbridgeDocumentation.service';
import { useAuthStore } from '@/store';
import { buildTruckReference } from '@/utils/truckReference';
import { isLoadingSlug } from '@/weighbridge/rules';

function param(value: string | string[] | undefined) {
  return typeof value === 'string' ? value : value?.[0];
}

export default function RegisterSamplingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug: string }>();
  const slug = canonicalOperationSlug(param(params.slug));
  const operation = findOperation(slug);
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const mutation = useMutation({
    mutationFn: SamplingService.create,
    onSuccess: (record) => {
      queryClient.invalidateQueries({ queryKey: ['samplings', record.slug] });
      showSnackbar('Échantillon enregistré', 'success');
      router.replace(`/modules/${record.slug}/sample/${record.id}` as never);
    },
    onError: () => showSnackbar('Impossible d\'enregistrer l\'échantillon', 'error'),
  });

  if (isLoadingSlug(slug)) {
    return <LoadingRegisterScreen slug={slug} />;
  }

  if (isEmbarquementSlug(slug)) {
    return <EmbarquementRegisterScreen slug={slug} />;
  }

  if (isDamageSlug(slug)) {
    return <DamageRegisterScreen slug={slug} />;
  }

  if (isBoatSlug(slug)) {
    return <BoatRegisterScreen slug={slug} />;
  }

  if (!isSamplingSlug(slug)) {
    return <ErrorState message="Ce module n'est pas un sampling" onRetry={() => router.back()} />;
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Enregistrer</Text>
            <Text style={styles.headerSub}>{operation?.label ?? slug}</Text>
          </View>
        </View>
      </LinearGradient>
      <SamplingForm
        submitLabel="Enregistrer"
        pending={mutation.isPending}
        onSubmit={(value) => mutation.mutate({ slug: 'sampling', ...value })}
      />
    </View>
  );
}

function BoatRegisterScreen({ slug }: { slug: 'boat' }) {
  const router = useRouter();
  const operation = findOperation(slug);
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const mutation = useMutation({
    mutationFn: (value: BoatFormValue) => BoatService.create({ slug, ...value }),
    onSuccess: (record) => {
      queryClient.invalidateQueries({ queryKey: ['boats', record.slug] });
      showSnackbar('Dossier bateau enregistré', 'success');
      router.replace(`/modules/${record.slug}` as never);
    },
    onError: () => showSnackbar('Impossible d\'enregistrer le dossier bateau', 'error'),
  });

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Enregistrer</Text>
            <Text style={styles.headerSub}>{operation?.label ?? slug}</Text>
          </View>
        </View>
      </LinearGradient>
      <BoatForm
        submitLabel="Enregistrer"
        pending={mutation.isPending}
        onSubmit={(value) => mutation.mutate(value)}
      />
    </View>
  );
}

function DamageRegisterScreen({ slug }: { slug: 'damage' }) {
  const router = useRouter();
  const operation = findOperation(slug);
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const mutation = useMutation({
    mutationFn: (value: DamageFormValue) => DamageService.create({ slug, ...value }),
    onSuccess: (record) => {
      queryClient.invalidateQueries({ queryKey: ['damages', record.slug] });
      showSnackbar('Constat enregistré', 'success');
      router.replace(`/modules/${record.slug}/damage/${record.id}` as never);
    },
    onError: () => showSnackbar('Impossible d\'enregistrer le constat', 'error'),
  });

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Enregistrer</Text>
            <Text style={styles.headerSub}>{operation?.label ?? slug}</Text>
          </View>
        </View>
      </LinearGradient>
      <DamageForm
        submitLabel="Enregistrer"
        pending={mutation.isPending}
        onSubmit={(value) => mutation.mutate(value)}
      />
    </View>
  );
}

function EmbarquementRegisterScreen({ slug }: { slug: 'embarquement' }) {
  const router = useRouter();
  const operation = findOperation(slug);
  const queryClient = useQueryClient();
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const mutation = useMutation({
    mutationFn: (value: EmbarquementFormValue) => EmbarquementService.create({ slug, ...value }),
    onSuccess: (record) => {
      queryClient.invalidateQueries({ queryKey: ['embarquements', record.slug] });
      showSnackbar('Embarquement enregistré', 'success');
      router.replace(`/modules/${record.slug}/embarquement/${record.id}` as never);
    },
    onError: () => showSnackbar('Impossible d\'enregistrer l\'embarquement', 'error'),
  });

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Enregistrer</Text>
            <Text style={styles.headerSub}>{operation?.label ?? slug}</Text>
          </View>
        </View>
      </LinearGradient>
      <EmbarquementForm
        submitLabel="Enregistrer"
        pending={mutation.isPending}
        onSubmit={(value) => mutation.mutate(value)}
      />
    </View>
  );
}

function LoadingRegisterScreen({ slug }: { slug: string }) {
  const router = useRouter();
  const operation = findOperation(slug);
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const showSnackbar = useUIStore((s) => s.showSnackbar);

  const mutation = useMutation({
    mutationFn: async (value: { klot: string; trailerNumber: string; truckPhoto: string; comment: string; photoGrids: import('@/types/weighbridgeDocumentation.types').PhotoGrid[] }) => {
      const registeredAt = new Date();
      const truckNumber = buildTruckReference(value.trailerNumber, registeredAt);
      const truck = await TruckService.create({
        truckType: 'packaging',
        klot: value.klot,
        comment: value.comment,
        truckPhoto: {
          id: `photo-${Date.now()}`,
          uri: value.truckPhoto,
          name: 'truck-photo.jpg',
          uploadedAt: registeredAt.toISOString(),
        },
        truckNumber,
        trailerNumber: truckNumber.split('.')[0],
        licensePlate: '',
        operatorId: user?.id ?? 'u3',
        operatorName: `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim(),
        warehouseId: user?.warehouseId ?? '',
        warehouseName: user?.warehouseName ?? '',
        departmentId: user?.departmentId ?? '',
        departmentName: user?.departmentName ?? '',
        countryId: user?.countryId ?? '',
        countryName: 'DRC',
        registrationDate: registeredAt.toISOString(),
      });
      WeighbridgeDocumentationService.saveGrids(slug, truck.id, value.photoGrids);
      return truck;
    },
    onSuccess: (truck) => {
      queryClient.invalidateQueries({ queryKey: ['trucks'] });
      showSnackbar(truck.truckNumber, 'success');
      router.replace(`/modules/${slug}` as never);
    },
    onError: () => showSnackbar('Impossible d\'enregistrer le truck', 'error'),
  });

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Enregistrer</Text>
            <Text style={styles.headerSub}>{operation?.label ?? slug}</Text>
          </View>
        </View>
      </LinearGradient>
      <LoadingRegistrationForm
        submitLabel="Enregistrer"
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
