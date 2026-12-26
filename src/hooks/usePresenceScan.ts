import { usePresenceStore } from '@/store/presenceStore';
import { useWeeklyQrStore } from '@/store/weeklyQrStore';
import { useAuthStore, useUIStore } from '@/store';

export type PresenceScanHandleResult = {
  success: boolean;
};

export function usePresenceScan() {
  const user = useAuthStore((s) => s.user);
  const showSnackbar = useUIStore((s) => s.showSnackbar);
  const recordScan = usePresenceStore((s) => s.recordScan);
  const currentQr = useWeeklyQrStore((s) => s.current);
  const ensureCurrentQr = useWeeklyQrStore((s) => s.ensureCurrent);
  const validateQrCode = useWeeklyQrStore((s) => s.validateCode);
  const userCode = user?.email ?? user?.id;

  const handleScan = (code: string): PresenceScanHandleResult => {
    const validation = validateQrCode(code, new Date());
    if (!validation.valid) {
      showSnackbar(validation.message, 'error');
      return { success: false };
    }
    const targetCode = validation.userCode ?? userCode ?? validation.qr.token;
    const result = recordScan(targetCode, new Date());
    if (result.status === 'checked_in' || result.status === 'checked_out') {
      showSnackbar(result.message, 'success');
      return { success: true };
    }
    if (result.status === 'blocked_before_18h' || result.status === 'already_completed') {
      showSnackbar(result.message, 'info');
      return { success: false };
    }
    showSnackbar(result.message, 'error');
    return { success: false };
  };

  return {
    currentQr,
    ensureCurrentQr,
    handleScan,
    userCode,
  };
}
