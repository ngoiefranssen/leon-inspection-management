import { toDateKey } from '@/store/presenceStore';

export const PAYROLL_CUTOFF_DAY = 25;

export type DateRange = {
  from: string;
  to: string;
};

export function getPayrollPeriod(now: Date = new Date()): DateRange {
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();

  if (day > PAYROLL_CUTOFF_DAY) {
    return {
      from: toDateKey(new Date(year, month, PAYROLL_CUTOFF_DAY)),
      to: toDateKey(new Date(year, month + 1, PAYROLL_CUTOFF_DAY)),
    };
  }

  return {
    from: toDateKey(new Date(year, month - 1, PAYROLL_CUTOFF_DAY)),
    to: toDateKey(new Date(year, month, PAYROLL_CUTOFF_DAY)),
  };
}

export function isDateKeyInRange(dateKey: string, from: string, to: string): boolean {
  if (!from && !to) return true;
  const start = from && to && from > to ? to : from;
  const end = from && to && from > to ? from : to;
  if (start && dateKey < start) return false;
  if (end && dateKey > end) return false;
  return true;
}

export function formatPeriodLabel(from: string, to: string): string {
  if (!from && !to) return 'Toutes les périodes';
  if (from && to) return `${from} au ${to}`;
  if (from) return `À partir du ${from}`;
  return `Jusqu’au ${to}`;
}
