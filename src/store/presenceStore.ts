import { create } from 'zustand';
import { mockUsers } from '@/mock/data/users.mock';

export const CHECKOUT_HOUR = 18;
const STORAGE_KEY = 'hh-wms.presence';

export type PresenceDirection = 'in' | 'out';

export type PresenceRecord = {
  id: string;
  code: string;
  name: string;
  direction: PresenceDirection;
  dateKey: string;
  scannedAt: string;
  checkInAt: string;
  checkOutAt?: string;
};

export type PresenceScanStatus = 'checked_in' | 'checked_out' | 'blocked_before_18h' | 'already_completed' | 'invalid';

export type PresenceScanResult = {
  status: PresenceScanStatus;
  record?: PresenceRecord;
  message: string;
};

export type TodayPresenceStatus = 'not_scanned' | 'waiting_checkout' | 'checkout_due' | 'completed';

export function toDateKey(dateInput: Date | string = new Date()): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayPresenceStatus(
  records: PresenceRecord[],
  userCode: string | undefined,
  now: Date = new Date(),
): TodayPresenceStatus {
  const todayKey = toDateKey(now);
  const code = userCode?.trim().toLowerCase();
  const todayRecord = records.find((item) => (
    item.dateKey === todayKey && (!code || item.code.toLowerCase() === code)
  ));
  if (!todayRecord) return 'not_scanned';
  if (todayRecord.checkOutAt) return 'completed';
  return now.getHours() >= CHECKOUT_HOUR ? 'checkout_due' : 'waiting_checkout';
}

function resolvePerson(code: string) {
  const user = mockUsers.find(
    (item) => item.id === code || item.email.toLowerCase() === code.toLowerCase(),
  );
  return user ? `${user.firstName} ${user.lastName}` : code;
}

function loadRecords(): PresenceRecord[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PresenceRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecords(records: PresenceRecord[]) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

type PresenceStore = {
  records: PresenceRecord[];
  recordScan: (rawCode: string, now?: Date) => PresenceScanResult;
  clearAll: () => void;
};

export const usePresenceStore = create<PresenceStore>((set, get) => ({
  records: loadRecords(),
  recordScan: (rawCode, now = new Date()) => {
    const code = rawCode.trim();
    if (!code) {
      return { status: 'invalid', message: 'QR code invalide.' };
    }

    const dateKey = toDateKey(now);
    const isoNow = now.toISOString();
    const existingIndex = get().records.findIndex(
      (item) => item.dateKey === dateKey && item.code.toLowerCase() === code.toLowerCase(),
    );

    if (existingIndex === -1) {
      const record: PresenceRecord = {
        id: `p-${Date.now()}-${code}`,
        code,
        name: resolvePerson(code),
        direction: 'in',
        dateKey,
        scannedAt: isoNow,
        checkInAt: isoNow,
      };
      const next = [record, ...get().records];
      saveRecords(next);
      set({ records: next });
      return {
        status: 'checked_in',
        record,
        message: `Entrée enregistrée pour ${record.name}. La sortie pourra être scannée à 18h00.`,
      };
    }

    const existing = get().records[existingIndex];
    if (existing.checkOutAt) {
      return {
        status: 'already_completed',
        record: existing,
        message: `${existing.name} a déjà scanné son entrée et sa sortie aujourd'hui.`,
      };
    }

    if (now.getHours() < CHECKOUT_HOUR) {
      return {
        status: 'blocked_before_18h',
        record: existing,
        message: `Entrée déjà scannée pour ${existing.name}. La sortie sera disponible à partir de 18h00.`,
      };
    }

    const updated: PresenceRecord = {
      ...existing,
      direction: 'out',
      scannedAt: isoNow,
      checkOutAt: isoNow,
    };
    const next = get().records.map((item, idx) => (idx === existingIndex ? updated : item));
    saveRecords(next);
    set({ records: next });
    return {
      status: 'checked_out',
      record: updated,
      message: `Sortie enregistrée pour ${updated.name}.`,
    };
  },
  clearAll: () => {
    saveRecords([]);
    set({ records: [] });
  },
}));
