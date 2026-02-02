import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAuthSlice, AuthState } from './slices/authSlice';
import { createOrderSlice, OrderState } from './slices/orderSlice';
import { createRiderSlice, RiderState } from './slices/riderSlice';

type StoreState = AuthState & OrderState & RiderState;

export const useStore = create<StoreState>()(
  persist(
    (...args) => ({
      ...createAuthSlice(...args),
      ...createOrderSlice(...args),
      ...createRiderSlice(...args),
    }),
    {
      name: 'rider-app-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        // Only persist auth data and essential rider info
        isAuthenticated: state.isAuthenticated,
        riderId: state.riderId,
        phoneNumber: state.phoneNumber,
        name: state.name,
        status: state.status,
        authToken: state.authToken,
        availability: state.availability,
        stats: state.stats,
        earnings: state.earnings,
      }),
    }
  )
);

// Selectors
export const useAuth = () => useStore((state) => ({
  isAuthenticated: state.isAuthenticated,
  riderId: state.riderId,
  phoneNumber: state.phoneNumber,
  name: state.name,
  status: state.status,
  authToken: state.authToken,
  setAuth: state.setAuth,
  clearAuth: state.clearAuth,
  updateAuthToken: state.updateAuthToken,
}));

export const useOrders = () => useStore((state) => ({
  orders: state.orders,
  activeOrders: state.activeOrders,
  currentOrder: state.currentOrder,
  isLoading: state.isLoading,
  lastSync: state.lastSync,
  setOrders: state.setOrders,
  addOrder: state.addOrder,
  updateOrder: state.updateOrder,
  setCurrentOrder: state.setCurrentOrder,
  setLoading: state.setLoading,
  clearOrders: state.clearOrders,
  setLastSync: state.setLastSync,
}));

export const useRider = () => useStore((state) => ({
  availability: state.availability,
  currentShift: state.currentShift,
  stats: state.stats,
  earnings: state.earnings,
  location: state.location,
  setAvailability: state.setAvailability,
  setCurrentShift: state.setCurrentShift,
  setStats: state.setStats,
  setEarnings: state.setEarnings,
  setLocation: state.setLocation,
  clearRiderData: state.clearRiderData,
}));

