import { create } from 'zustand';

const STORAGE_KEY = 'hh-wms.weekly-qr';
export const QR_VALIDITY_DAYS = 7;
const WEEK_MS = QR_VALIDITY_DAYS * 24 * 60 * 60 * 1000;

export type WeeklyQrCode = {
  token: string;
  createdAt: string;
  expiresAt: string;
};

type PersistedState = {
  current: WeeklyQrCode | null;
  expiredTokens: string[];
};

export type QrValidationResult =
  | { valid: true; qr: WeeklyQrCode; userCode?: string }
  | { valid: false; reason: 'expired' | 'invalid'; message: string };

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

function buildWeeklyQr(now: Date = new Date()): WeeklyQrCode {
  const start = new Date(now);
  const expires = new Date(start.getTime() + WEEK_MS);
  const stamp = `${start.getFullYear()}${String(start.getMonth() + 1).padStart(2, '0')}${String(start.getDate()).padStart(2, '0')}`;
  return {
    token: `HHWMS-7J-${stamp}-${randomSuffix()}`,
    createdAt: start.toISOString(),
    expiresAt: expires.toISOString(),
  };
}

export function isQrExpired(qr: WeeklyQrCode | null, now: Date = new Date()): boolean {
  if (!qr) return true;
  const expiry = new Date(qr.expiresAt).getTime();
  return Number.isNaN(expiry) || now.getTime() >= expiry;
}

export function formatRemainingValidity(qr: WeeklyQrCode | null, now: Date = new Date()): string {
  if (!qr) return 'Expiré';
  const diffMs = new Date(qr.expiresAt).getTime() - now.getTime();
  if (diffMs <= 0) return 'Expiré';
  const totalHours = Math.floor(diffMs / (60 * 60 * 1000));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days > 0) return `${days}j ${hours}h restant${days > 1 ? 's' : ''}`;
  const mins = Math.max(1, Math.floor((diffMs % (60 * 60 * 1000)) / 60000));
  return hours > 0 ? `${hours}h ${mins}min restantes` : `${mins} min restantes`;
}

function loadState(): PersistedState {
  if (typeof localStorage === 'undefined') {
    return { current: buildWeeklyQr(), expiredTokens: [] };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = { current: buildWeeklyQr(), expiredTokens: [] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as PersistedState;
    const now = new Date();
    if (!parsed.current || isQrExpired(parsed.current, now)) {
      const expiredTokens = parsed.current
        ? [parsed.current.token, ...(parsed.expiredTokens ?? [])].slice(0, 20)
        : (parsed.expiredTokens ?? []);
      const fresh = { current: buildWeeklyQr(now), expiredTokens };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return { current: parsed.current, expiredTokens: parsed.expiredTokens ?? [] };
  } catch {
    return { current: buildWeeklyQr(), expiredTokens: [] };
  }
}

function saveState(state: PersistedState) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

type WeeklyQrStore = {
  current: WeeklyQrCode;
  expiredTokens: string[];
  ensureCurrent: (now?: Date) => WeeklyQrCode;
  regenerate: (now?: Date) => WeeklyQrCode;
  validateCode: (rawCode: string, now?: Date) => QrValidationResult;
};

const initial = loadState();

export const useWeeklyQrStore = create<WeeklyQrStore>((set, get) => ({
  current: initial.current ?? buildWeeklyQr(),
  expiredTokens: initial.expiredTokens,

  ensureCurrent: (now = new Date()) => {
    const { current, expiredTokens } = get();
    if (!isQrExpired(current, now)) return current;
    const nextExpired = [current.token, ...expiredTokens].slice(0, 20);
    const nextCurrent = buildWeeklyQr(now);
    const nextState = { current: nextCurrent, expiredTokens: nextExpired };
    saveState(nextState);
    set(nextState);
    return nextCurrent;
  },

  regenerate: (now = new Date()) => {
    const { current, expiredTokens } = get();
    const nextExpired = [current.token, ...expiredTokens].slice(0, 20);
    const nextCurrent = buildWeeklyQr(now);
    const nextState = { current: nextCurrent, expiredTokens: nextExpired };
    saveState(nextState);
    set(nextState);
    return nextCurrent;
  },

  validateCode: (rawCode, now = new Date()) => {
    const trimmed = rawCode.trim();
    if (!trimmed) {
      return { valid: false, reason: 'invalid', message: 'QR code invalide.' };
    }

    const active = get().ensureCurrent(now);
    const [tokenPart, userPart] = trimmed.split('|').map((part) => part.trim());

    if (tokenPart === active.token) {
      return { valid: true, qr: active, userCode: userPart || undefined };
    }

    if (get().expiredTokens.includes(tokenPart) || tokenPart.startsWith('HHWMS-7J-')) {
      return {
        valid: false,
        reason: 'expired',
        message: 'Ce QR code a expiré (validité d’une semaine dépassée). Un nouveau QR code a été généré.',
      };
    }

    return {
      valid: false,
      reason: 'invalid',
      message: 'QR code invalide. Veuillez scanner le QR code de la semaine en cours.',
    };
  },
}));
