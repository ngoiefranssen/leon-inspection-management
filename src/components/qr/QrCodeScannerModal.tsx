import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '@/theme';

type Props = {
  visible: boolean;
  title?: string;
  subtitle?: string;
  defaultCode?: string;
  onCancel: () => void;
  onScanned: (code: string) => void;
};

export function QrCodeScannerModal({
  visible,
  title = 'Scanner un QR Code',
  subtitle = 'Placez le QR code dans le cadre pour enregistrer automatiquement.',
  defaultCode = '',
  onCancel,
  onScanned,
}: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [manualCode, setManualCode] = useState(defaultCode);
  const scannedRef = useRef(false);

  useEffect(() => {
    if (!visible) return;
    scannedRef.current = false;
    setManualCode(defaultCode);
    if (Platform.OS !== 'web' && permission && !permission.granted && permission.canAskAgain) {
      void requestPermission();
    }
  }, [defaultCode, permission, requestPermission, visible]);

  const emitScan = (raw: string) => {
    const code = raw.trim();
    if (!code || scannedRef.current) return;
    scannedRef.current = true;
    onScanned(code);
  };

  const canUseNativeCamera = Platform.OS !== 'web' && Boolean(permission?.granted);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <View style={styles.root}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          <TouchableOpacity
            onPress={onCancel}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Fermer le scanner"
          >
            <MaterialCommunityIcons name="close" size={24} color={Colors.textInverse} />
          </TouchableOpacity>
        </View>

        <View style={styles.scannerArea}>
          {canUseNativeCamera ? (
            <>
              <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={({ data }) => {
                  if (data) emitScan(data);
                }}
              />
              <View style={styles.frameOverlay} pointerEvents="none">
                <View style={styles.scanFrame} />
              </View>
            </>
          ) : (
            <View style={styles.fallbackBox}>
              <MaterialCommunityIcons name="qrcode-scan" size={56} color={Colors.secondaryLight} />
              <Text style={styles.fallbackTitle}>
                {Platform.OS === 'web'
                  ? 'Scan QR sur navigateur'
                  : 'Autorisation caméra requise'}
              </Text>
              <Text style={styles.fallbackBody}>
                {Platform.OS === 'web'
                  ? 'Saisissez ou collez la valeur du QR code pour enregistrer immédiatement.'
                  : 'Autorisez l’accès à la caméra pour scanner automatiquement ou saisissez le code ci-dessous.'}
              </Text>
              {Platform.OS !== 'web' && !permission?.granted ? (
                <TouchableOpacity
                  style={styles.permBtn}
                  onPress={() => { void requestPermission(); }}
                  accessibilityRole="button"
                >
                  <Text style={styles.permBtnText}>Autoriser la caméra</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )}
        </View>

        <View style={styles.manualSection}>
          <Text style={styles.manualLabel}>Code badge / QR (saisie rapide)</Text>
          <View style={styles.manualRow}>
            <TextInput
              style={styles.manualInput}
              value={manualCode}
              onChangeText={setManualCode}
              placeholder="Ex: u3 ou jean.mutombo@hhwms.cd"
              placeholderTextColor="rgba(255,255,255,0.45)"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={() => emitScan(manualCode)}
            />
            <TouchableOpacity
              style={[styles.validateBtn, !manualCode.trim() && styles.validateBtnDisabled]}
              onPress={() => emitScan(manualCode)}
              disabled={!manualCode.trim()}
              accessibilityRole="button"
              accessibilityLabel="Valider le QR code"
            >
              <MaterialCommunityIcons name="check" size={22} color={Colors.textInverse} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0D0D2B' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 52,
    paddingBottom: Spacing.base,
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  headerText: { flex: 1 },
  title: { ...Typography.titleLarge, color: Colors.textInverse },
  subtitle: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerArea: { flex: 1, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  frameOverlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  scanFrame: {
    width: 240,
    height: 240,
    borderRadius: Radius.xl,
    borderWidth: 3,
    borderColor: Colors.secondaryLight,
    backgroundColor: 'transparent',
  },
  fallbackBox: {
    alignItems: 'center',
    paddingHorizontal: Spacing['2xl'],
    gap: Spacing.sm,
  },
  fallbackTitle: { ...Typography.titleMedium, color: Colors.textInverse, textAlign: 'center' },
  fallbackBody: { ...Typography.bodySmall, color: 'rgba(255,255,255,0.72)', textAlign: 'center' },
  permBtn: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.secondaryContainer,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
  },
  permBtnText: { ...Typography.labelLarge, color: Colors.textInverse },
  manualSection: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing['2xl'],
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  manualLabel: { ...Typography.labelSmall, color: 'rgba(255,255,255,0.75)', marginBottom: Spacing.xs },
  manualRow: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
  manualInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: Radius.input,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.textInverse,
    ...Typography.bodyMedium,
  },
  validateBtn: {
    width: 48,
    height: 48,
    borderRadius: Radius.input,
    backgroundColor: Colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  validateBtnDisabled: { opacity: 0.4 },
});
