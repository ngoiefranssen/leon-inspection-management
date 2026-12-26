import React, { useSyncExternalStore, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Typography, Spacing, Radius, Shadows } from '@/theme';
import { ErrorState } from '@/components/feedback/States';
import { CommentField } from '@/components/forms/CommentField';
import { SearchBar } from '@/components/forms/SearchBar';
import { findOperation } from '@/navigation/operationsMenu';
import {
  WeighbridgeDocumentationService,
  getWeighbridgeDocsRevision,
  subscribeWeighbridgeDocs,
} from '@/services/weighbridgeDocumentation.service';
import { useUIStore } from '@/store';
import { formatFilterDate } from '@/utils/dateFilter';
import { downloadPdf, mergePdfFiles, viewPdf } from '@/utils/pdfDownload';
import { formatFooterDate } from '@/utils/documentFooter';
import { stampPdfFooter } from '@/utils/weighbridgeReportPdf';
import { pdfImportSchema } from '@/validation/schemas';
import { validateForm } from '@/validation/parseForm';
import type { StoredPdf, WeighbridgePdfKind } from '@/types/weighbridgeDocumentation.types';

import { dossierSiteName, isDossierSlug } from '@/weighbridge/rules';
import { canonicalOperationSlug } from '@/utils/operationSlug';

function param(value: string | string[] | undefined) {
  return typeof value === 'string' ? value : value?.[0];
}

function calendarDay(iso: string) {
  const date = new Date(iso);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function groupByDay(files: StoredPdf[]) {
  const groups = new Map<string, StoredPdf[]>();
  [...files]
    .sort((a, b) => a.uploadedAt.localeCompare(b.uploadedAt))
    .forEach((file) => {
      const day = calendarDay(file.uploadedAt);
      groups.set(day, [...(groups.get(day) ?? []), file]);
    });
  return [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]));
}

export default function WeighbridgeDocumentsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug: string }>();
  const slug = canonicalOperationSlug(param(params.slug));
  const allowed = isDossierSlug(slug);
  const operation = findOperation(slug);
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const revision = useSyncExternalStore(subscribeWeighbridgeDocs, getWeighbridgeDocsRevision, getWeighbridgeDocsRevision);
  const [busy, setBusy] = useState(false);
  const [comment, setComment] = useState('');
  const [search, setSearch] = useState('');

  if (!allowed || !slug) {
    return <ErrorState message="Ce module n'a pas de dossier photographique" onRetry={() => router.back()} />;
  }

  const query = search.trim().toLowerCase();
  const matchesPdf = (file: StoredPdf) => {
    if (!query) return true;
    const haystack = [file.name, file.comment ?? '', formatFilterDate(calendarDay(file.uploadedAt))].join(' ').toLowerCase();
    return haystack.includes(query);
  };
  const imported = WeighbridgeDocumentationService.listPdfs(slug, 'imported').filter(matchesPdf);
  const generated = WeighbridgeDocumentationService.listPdfs(slug, 'generated').filter(matchesPdf);
  void revision;

  const importPdf = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled || !result.assets[0]) return;
    const file = result.assets[0];
    const parsed = validateForm(pdfImportSchema, {
      name: file.name,
      uri: file.uri,
      mimeType: file.mimeType,
      comment,
    });
    if (!parsed.success) {
      showSnackbar(parsed.errors.name ?? parsed.message, 'error');
      return;
    }
    const response = await fetch(parsed.data.uri);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (!bytes.byteLength) {
      showSnackbar('Sélectionnez un fichier PDF', 'error');
      return;
    }
    WeighbridgeDocumentationService.addPdf(slug, 'imported', { name: parsed.data.name, bytes, comment: parsed.data.comment });
    showSnackbar('PDF importé', 'success');
  };

  const bytesForReading = async (file: StoredPdf) => {
    const bytes = WeighbridgeDocumentationService.pdfBytes(slug, file.id);
    if (!bytes) return null;
    if (file.kind === 'generated') return bytes;
    return stampPdfFooter(bytes, file.uploadedAt);
  };

  const openFile = async (file: StoredPdf) => {
    const bytes = await bytesForReading(file);
    if (!bytes) return;
    viewPdf(bytes);
  };

  const downloadFile = async (file: StoredPdf) => {
    const bytes = await bytesForReading(file);
    if (!bytes) return;
    downloadPdf(file.name, bytes);
  };

  const downloadDay = async (files: StoredPdf[], day: string, kind: WeighbridgePdfKind) => {
    setBusy(true);
    try {
      const copies = (await Promise.all(files.map((file) => bytesForReading(file)))).filter((item): item is Uint8Array => !!item);
      const bytes = copies.length === 1 ? copies[0] : await mergePdfFiles(copies);
      const prefix = kind === 'imported' ? 'PDF-importes' : 'PDF-generes';
      downloadPdf(`${prefix}-${day}.pdf`, bytes);
    } catch {
      showSnackbar('Impossible de télécharger les PDF de cette journée', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Go back">
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Espace documentaire</Text>
            <Text style={styles.headerSub}>{operation?.label ?? slug}</Text>
          </View>
        </View>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un document PDF…"
          accessibilityLabel="Rechercher un document"
          style={styles.searchBar}
        />
      </LinearGradient>
      <ScrollView contentContainerStyle={styles.content}>
        <CommentField value={comment} onChangeText={setComment} />
        <PdfGroup
          title="PDF importés"
          description={`Documents ajoutés dans ${dossierSiteName(slug) === 'offloading' ? 'cet offloading' : `ce ${dossierSiteName(slug)}`}. Les consulter ou les télécharger n’altère pas le fichier d’origine.`}
          files={imported}
          kind="imported"
          busy={busy}
          actionLabel="Importer un PDF"
          onAction={() => { void importPdf(); }}
          onView={(file) => { void openFile(file); }}
          onDownload={(file) => { void downloadFile(file); }}
          onDownloadDay={(files, day) => { void downloadDay(files, day, 'imported'); }}
        />
        <PdfGroup
          title="PDF générés"
          description="Créés à partir des dossiers photographiques. Chaque génération ajoute un nouveau document, sans remplacer les PDF importés ni les rapports déjà produits."
          files={generated}
          kind="generated"
          busy={busy}
          onView={(file) => { void openFile(file); }}
          onDownload={(file) => { void downloadFile(file); }}
          onDownloadDay={(files, day) => { void downloadDay(files, day, 'generated'); }}
        />
      </ScrollView>
    </View>
  );
}

function PdfGroup({
  title,
  description,
  files,
  kind,
  busy,
  actionLabel,
  onAction,
  onView,
  onDownload,
  onDownloadDay,
}: {
  title: string;
  description: string;
  files: StoredPdf[];
  kind: WeighbridgePdfKind;
  busy: boolean;
  actionLabel?: string;
  onAction?: () => void;
  onView: (file: StoredPdf) => void;
  onDownload: (file: StoredPdf) => void;
  onDownloadDay: (files: StoredPdf[], day: string) => void;
}) {
  const days = groupByDay(files);
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {files.length === 0 ? <Text style={styles.empty}>Aucun document.</Text> : null}
      {days.map(([day, dayFiles]) => (
        <View key={`${kind}-${day}`} style={styles.day}>
          <View style={styles.dayHeader}>
            <Text style={styles.dayTitle}>{formatFilterDate(day)}</Text>
            <TouchableOpacity
              onPress={() => onDownloadDay(dayFiles, day)}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel={`Télécharger les PDF ${kind === 'imported' ? 'importés' : 'générés'} du ${formatFilterDate(day)}`}
            >
              <Text style={styles.dayAction}>Télécharger les PDF du jour</Text>
            </TouchableOpacity>
          </View>
          {dayFiles.map((file) => (
            <View key={file.id} style={styles.row}>
              <MaterialCommunityIcons name="file-pdf-box" size={22} color={Colors.error} />
              <View style={styles.fileText}>
                <Text style={styles.name} numberOfLines={1}>{file.name}</Text>
                <Text style={styles.footerLine}>{formatFooterDate(file.uploadedAt)}</Text>
              </View>
              <TouchableOpacity onPress={() => onView(file)} accessibilityRole="button" accessibilityLabel={`Consulter ${file.name}`}>
                <Text style={styles.link}>Consulter</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onDownload(file)} accessibilityRole="button" accessibilityLabel={`Télécharger ${file.name}`}>
                <Text style={styles.link}>Télécharger</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      ))}
      {onAction && actionLabel ? (
        <TouchableOpacity style={styles.importBtn} onPress={onAction} accessibilityRole="button" accessibilityLabel={actionLabel}>
          <MaterialCommunityIcons name="file-plus-outline" size={18} color={Colors.primary} />
          <Text style={styles.importText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 52, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  searchBar: { marginTop: Spacing.md },
  headerText: { flex: 1 },
  headerTitle: { ...Typography.titleLarge, color: Colors.textInverse },
  headerSub: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.75)' },
  content: { padding: Spacing.base, paddingBottom: 120 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    ...Shadows.card,
  },
  cardTitle: { ...Typography.titleSmall, color: Colors.textPrimary },
  description: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 4, marginBottom: Spacing.sm },
  empty: { ...Typography.bodySmall, color: Colors.textTertiary, marginBottom: Spacing.sm },
  day: { borderTopWidth: 1, borderTopColor: Colors.divider, paddingTop: Spacing.sm, marginTop: Spacing.sm },
  dayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  dayTitle: { ...Typography.labelLarge, color: Colors.textPrimary },
  dayAction: { ...Typography.labelMedium, color: Colors.primary },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.sm },
  fileText: { flex: 1 },
  name: { ...Typography.bodyMedium, color: Colors.textPrimary },
  footerLine: { ...Typography.labelSmall, color: Colors.textSecondary },
  link: { ...Typography.labelMedium, color: Colors.primary },
  importBtn: {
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
  importText: { ...Typography.labelLarge, color: Colors.primary },
});
