import { create } from 'zustand';
import type { LEAVE_TYPES } from '@/validation/schemas';

const STORAGE_KEY = 'hh-wms.absences';

export type LeaveType = typeof LEAVE_TYPES[number];
export type StaffingMaintained = 'yes' | 'no';
export type AbsenceStatus = 'pending' | 'favorable' | 'unfavorable' | 'approved' | 'refused';

export type AbsenceRequest = {
  id: string;
  fullName: string;
  employeeId: string;
  jobTitle: string;
  department: string;
  team: string;
  site: string;
  supervisor: string;
  emergencyPhone: string;
  leaveType: LeaveType;
  leaveTypeOther: string;
  startDate: string;
  endDate: string;
  returnDate: string;
  totalDays: number;
  balanceBefore: number;
  balanceAfter: number;
  replacementName: string;
  replacementRole: string;
  staffingMaintained: StaffingMaintained;
  staffingPresent: number;
  staffingTotal: number;
  transferredWork: string;
  handoverDate: string;
  replacementVisa: string;
  certified: boolean;
  comment: string;
  status: AbsenceStatus;
  teamOpinion?: 'favorable' | 'unfavorable';
  teamOpinionDate?: string;
  hrDecision?: 'approved' | 'refused';
  hrMotif?: string;
  hrDecisionDate?: string;
  createdAt: string;
};

export const LEAVE_TYPE_LABEL: Record<LeaveType, string> = {
  annual: 'Congé Annuel Payé',
  exceptional: 'Congé Exceptionnel / Familial',
  medical: 'Congé Maladie / Médical',
  recovery: 'Récupération / Repos',
  maternity: 'Congé Maternité / Paternité',
  unpaid: 'Congé Sans Solde',
  training: 'Formation / Mission',
  other: 'Autre',
};

export const ABSENCE_STATUS_LABEL: Record<AbsenceStatus, string> = {
  pending: 'En attente',
  favorable: 'Avis favorable',
  unfavorable: 'Avis défavorable',
  approved: 'Approuvé',
  refused: 'Refusé',
};

function loadRecords(): AbsenceRequest[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AbsenceRequest[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecords(records: AbsenceRequest[]) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

type AbsenceInput = Omit<
  AbsenceRequest,
  'id' | 'status' | 'createdAt' | 'teamOpinion' | 'teamOpinionDate' | 'hrDecision' | 'hrMotif' | 'hrDecisionDate'
>;

type AbsenceStore = {
  records: AbsenceRequest[];
  addRecord: (input: AbsenceInput, now?: Date) => AbsenceRequest;
  setTeamOpinion: (id: string, opinion: 'favorable' | 'unfavorable', now?: Date) => void;
  setHrDecision: (id: string, decision: 'approved' | 'refused', motif?: string, now?: Date) => void;
  deleteRecord: (id: string) => void;
};

export const useAbsenceStore = create<AbsenceStore>((set, get) => ({
  records: loadRecords(),
  addRecord: (input, now = new Date()) => {
    const record: AbsenceRequest = {
      ...input,
      id: `abs-${Date.now()}`,
      status: 'pending',
      createdAt: now.toISOString(),
    };
    const next = [record, ...get().records];
    saveRecords(next);
    set({ records: next });
    return record;
  },
  setTeamOpinion: (id, opinion, now = new Date()) => {
    const next = get().records.map((item) => (
      item.id === id
        ? {
            ...item,
            teamOpinion: opinion,
            teamOpinionDate: now.toISOString(),
            status: opinion === 'favorable' ? 'favorable' as const : 'unfavorable' as const,
          }
        : item
    ));
    saveRecords(next);
    set({ records: next });
  },
  setHrDecision: (id, decision, motif = '', now = new Date()) => {
    const next = get().records.map((item) => (
      item.id === id
        ? {
            ...item,
            hrDecision: decision,
            hrMotif: motif,
            hrDecisionDate: now.toISOString(),
            status: decision === 'approved' ? 'approved' as const : 'refused' as const,
          }
        : item
    ));
    saveRecords(next);
    set({ records: next });
  },
  deleteRecord: (id) => {
    const next = get().records.filter((item) => item.id !== id);
    saveRecords(next);
    set({ records: next });
  },
}));
