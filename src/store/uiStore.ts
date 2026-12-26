import { create } from 'zustand';

type SnackbarState = {
  visible: boolean;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
};

type UIStore = {
  snackbar: SnackbarState;
  isGlobalLoading: boolean;
  menuOpen: boolean;
  showSnackbar: (message: string, type?: SnackbarState['type']) => void;
  hideSnackbar: () => void;
  setGlobalLoading: (loading: boolean) => void;
  openMenu: () => void;
  closeMenu: () => void;
};

export const useUIStore = create<UIStore>((set) => ({
  snackbar: { visible: false, message: '', type: 'info' },
  isGlobalLoading: false,
  menuOpen: false,
  showSnackbar: (message, type = 'info') =>
    set({ snackbar: { visible: true, message, type } }),
  hideSnackbar: () =>
    set((state) => ({ snackbar: { ...state.snackbar, visible: false } })),
  setGlobalLoading: (loading) => set({ isGlobalLoading: loading }),
  openMenu: () => set({ menuOpen: true }),
  closeMenu: () => set({ menuOpen: false }),
}));
