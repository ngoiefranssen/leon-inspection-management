import React, { useEffect } from 'react';
import { QrCodeScannerModal } from '@/components/qr/QrCodeScannerModal';
import { usePresenceScan } from '@/hooks/usePresenceScan';
import { getTodayPresenceStatus, usePresenceStore } from '@/store/presenceStore';
import { useAuthStore } from '@/store';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

export function PresenceScanModal({ visible, onClose, onSuccess }: Props) {
  const user = useAuthStore((s) => s.user);
  const records = usePresenceStore((s) => s.records);
  const { currentQr, ensureCurrentQr, handleScan } = usePresenceScan();
  const userCode = user?.email ?? user?.id;
  const todayStatus = getTodayPresenceStatus(records, userCode);
  const checkoutDue = todayStatus === 'checkout_due';

  useEffect(() => {
    if (visible) ensureCurrentQr(new Date());
  }, [ensureCurrentQr, visible]);

  return (
    <QrCodeScannerModal
      visible={visible}
      title={checkoutDue ? 'Scanner la sortie (18h00)' : 'Scanner la présence'}
      subtitle="Scannez le QR code valide de la semaine (renouvelé tous les 7 jours)."
      defaultCode={currentQr.token}
      onCancel={onClose}
      onScanned={(code) => {
        onClose();
        const result = handleScan(code);
        if (result.success) onSuccess?.();
      }}
    />
  );
}
