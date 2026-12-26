import { create } from 'zustand';
import type { Notification } from '@/types';
import { mockNotifications } from '@/mock/data';

const STORAGE_KEY = 'hh-wms.notifications';

type ReadState = Record<string, { isRead: boolean; readAt?: string }>;

const ACTION_BY_ENTITY: Record<string, string> = {
  truck: '/(app)/trucks',
  inspection: '/(app)/inspection',
  weighbridge: '/(app)/weighbridge',
};

function hoursAgo(hours: number) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function seedNotifications(): Notification[] {
  const offsets = [0.2, 1, 3, 6, 20, 30, 52, 80];
  return mockNotifications.map((item, index) => ({
    ...item,
    createdAt: hoursAgo(offsets[index] ?? 24),
    actionUrl: item.relatedEntityType ? ACTION_BY_ENTITY[item.relatedEntityType] : undefined,
  }));
}

function loadReadState(): ReadState {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ReadState;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveReadState(items: Notification[]) {
  if (typeof localStorage === 'undefined') return;
  const state: ReadState = {};
  items.forEach((item) => {
    state[item.id] = { isRead: item.isRead, readAt: item.readAt };
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function hydrate(): Notification[] {
  const saved = loadReadState();
  return seedNotifications()
    .map((item) => {
      const stored = saved[item.id];
      return stored ? { ...item, isRead: stored.isRead, readAt: stored.readAt } : item;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

function unreadOf(items: Notification[]) {
  return items.filter((item) => !item.isRead).length;
}

type NotificationStore = {
  items: Notification[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  setUnreadCount: (count: number) => void;
  decrementUnread: () => void;
  clearUnread: () => void;
};

const initialItems = hydrate();

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  items: initialItems,
  unreadCount: unreadOf(initialItems),
  markRead: (id) => {
    const items = get().items.map((item) => (
      item.id === id && !item.isRead
        ? { ...item, isRead: true, readAt: new Date().toISOString() }
        : item
    ));
    saveReadState(items);
    set({ items, unreadCount: unreadOf(items) });
  },
  markAllRead: () => {
    const now = new Date().toISOString();
    const items = get().items.map((item) => (
      item.isRead ? item : { ...item, isRead: true, readAt: now }
    ));
    saveReadState(items);
    set({ items, unreadCount: 0 });
  },
  setUnreadCount: (count) => set({ unreadCount: Math.max(0, count) }),
  decrementUnread: () => set((state) => ({ unreadCount: Math.max(0, state.unreadCount - 1) })),
  clearUnread: () => get().markAllRead(),
}));
