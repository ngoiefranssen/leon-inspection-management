import { create } from 'zustand';
import { mockUsers } from '@/mock/data/users.mock';
import { toDateKey } from './presenceStore';

const STORAGE_KEY = 'hh-wms.overtime';

export type OvertimePaymentStatus = 'pending' | 'paid' | 'unpaid';

export type OvertimeRecord = {
  id: string;
  code: string;
  name: string;
  dateKey: string;
  hours: number;
  comment: string;
  status: OvertimePaymentStatus;
  createdAt: string;
};

type LegacyOvertimeRecord = Partial<OvertimeRecord> & {
  paid?: boolean;
  checkInAt?: string;
  checkOutAt?: string;
  durationMinutes?: number;
};

export const OVERTIME_STATUS_LABEL: Record<OvertimePaymentStatus, string> = {
  pending: 'En attente',
  paid: 'Payé',
  unpaid: 'Non payé',
};

export function formatHours(hours: number): string {
  const total = Math.max(0, Math.round(hours * 60));
  const h = Math.floor(total / 60);
  const mins = total % 60;
  if (h === 0) return `${mins} min`;
  if (mins === 0) return `${h}h`;
  return `${h}h ${String(mins).padStart(2, '0')}min`;
}

function resolvePerson(code: string) {
  const user = mockUsers.find(
    (item) => item.id === code || item.email.toLowerCase() === code.toLowerCase(),
  );
  return user ? `${user.firstName} ${user.lastName}` : code;
}

function hoursFromLegacy(item: LegacyOvertimeRecord): number {
  if (typeof item.hours === 'number' && !Number.isNaN(item.hours)) return item.hours;
  if (typeof item.durationMinutes === 'number' && !Number.isNaN(item.durationMinutes)) {
    return item.durationMinutes / 60;
  }
  if (item.checkInAt && item.checkOutAt) {
    const start = new Date(item.checkInAt).getTime();
    const end = new Date(item.checkOutAt).getTime();
    if (!Number.isNaN(start) && !Number.isNaN(end) && end > start) {
      return (end - start) / 3600000;
    }
  }
  return 0;
}

function statusFromLegacy(item: LegacyOvertimeRecord): OvertimePaymentStatus {
  if (item.status === 'pending' || item.status === 'paid' || item.status === 'unpaid') {
    return item.status;
  }
  if (item.paid === true) return 'paid';
  if (item.paid === false) return 'unpaid';
  return 'pending';
}

function normalizeRecord(item: LegacyOvertimeRecord): OvertimeRecord | null {
  if (!item.id || !item.dateKey) return null;
  const hours = hoursFromLegacy(item);
  if (hours <= 0) return null;
  return {
    id: item.id,
    code: item.code ?? '',
    name: item.name ?? item.code ?? '',
    dateKey: item.dateKey,
    hours,
    comment: item.comment ?? '',
    status: statusFromLegacy(item),
    createdAt: item.createdAt ?? item.checkInAt ?? new Date().toISOString(),
  };
}

function loadRecords(): OvertimeRecord[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LegacyOvertimeRecord[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeRecord).filter((item): item is OvertimeRecord => item !== null);
  } catch {
    return [];
  }
}

function saveRecords(records: OvertimeRecord[]) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

type OvertimeStore = {
  records: OvertimeRecord[];
  addRecord: (input: { hours: number; comment: string; userCode: string; userName?: string; now?: Date }) => OvertimeRecord;
  setStatus: (id: string, status: OvertimePaymentStatus) => void;
  deleteRecord: (id: string) => void;
};

export const useOvertimeStore = create<OvertimeStore>((set, get) => ({
  records: loadRecords(),
  addRecord: ({ hours, comment, userCode, userName, now = new Date() }) => {
    const record: OvertimeRecord = {
      id: `ot-${Date.now()}-${userCode}`,
      code: userCode,
      name: userName?.trim() || resolvePerson(userCode),
      dateKey: toDateKey(now),
      hours,
      comment,
      status: 'pending',
      createdAt: now.toISOString(),
    };
    const next = [record, ...get().records];
    saveRecords(next);
    set({ records: next });
    return record;
  },
  setStatus: (id, status) => {
    const next = get().records.map((item) => (item.id === id ? { ...item, status } : item));
    saveRecords(next);
    set({ records: next });
  },
  deleteRecord: (id) => {
    const next = get().records.filter((item) => item.id !== id);
    saveRecords(next);
    set({ records: next });
  },
}));
