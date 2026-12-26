import { create } from 'zustand';
import type { Truck } from '@/types';

type TruckStore = {
  selectedTruck: Truck | null;
  activeTruckId: string | null;
  selectTruck: (truck: Truck) => void;
  clearSelectedTruck: () => void;
  setActiveTruckId: (id: string | null) => void;
};

export const useTruckStore = create<TruckStore>((set) => ({
  selectedTruck: null,
  activeTruckId: null,
  selectTruck: (truck) => set({ selectedTruck: truck, activeTruckId: truck.id }),
  clearSelectedTruck: () => set({ selectedTruck: null, activeTruckId: null }),
  setActiveTruckId: (id) => set({ activeTruckId: id }),
}));
