import { StateCreator } from 'zustand';

export interface ShiftInfo {
  shiftId: string;
  warehouseCode: string;
  startedAt: string;
}

export interface RiderStats {
  totalDeliveries: number;
  completedDeliveries: number;
  cancelledDeliveries: number;
  averageRating: number;
  averageDeliveryTime?: number;
}

export interface Earnings {
  totalEarned: number;
  pendingAmount: number;
}

export interface RiderState {
  availability: 'available' | 'busy' | 'offline';
  currentShift: ShiftInfo | null;
  stats: RiderStats;
  earnings: Earnings;
  location: { lat: number; lng: number } | null;

  // Actions
  setAvailability: (availability: 'available' | 'busy' | 'offline') => void;
  setCurrentShift: (shift: ShiftInfo | null) => void;
  setStats: (stats: RiderStats) => void;
  setEarnings: (earnings: Earnings) => void;
  setLocation: (location: { lat: number; lng: number }) => void;
  clearRiderData: () => void;
}

export const createRiderSlice: StateCreator<RiderState> = (set) => ({
  availability: 'offline',
  currentShift: null,
  stats: {
    totalDeliveries: 0,
    completedDeliveries: 0,
    cancelledDeliveries: 0,
    averageRating: 0,
  },
  earnings: {
    totalEarned: 0,
    pendingAmount: 0,
  },
  location: null,

  setAvailability: (availability) => set({ availability }),

  setCurrentShift: (currentShift) => set({ currentShift }),

  setStats: (stats) => set({ stats }),

  setEarnings: (earnings) => set({ earnings }),

  setLocation: (location) => set({ location }),

  clearRiderData: () =>
    set({
      availability: 'offline',
      currentShift: null,
      stats: {
        totalDeliveries: 0,
        completedDeliveries: 0,
        cancelledDeliveries: 0,
        averageRating: 0,
      },
      earnings: {
        totalEarned: 0,
        pendingAmount: 0,
      },
      location: null,
    }),
});

