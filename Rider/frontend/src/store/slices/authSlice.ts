import { StateCreator } from 'zustand';
import { RiderAuthData } from '../../services/authService';

export interface AuthState {
  isAuthenticated: boolean;
  riderId: string | null;
  phoneNumber: string | null;
  name: string | null;
  status: string | null;
  authToken: string | null;
  
  // Actions
  setAuth: (data: RiderAuthData) => void;
  clearAuth: () => void;
  updateAuthToken: (token: string) => void;
}

export const createAuthSlice: StateCreator<AuthState> = (set) => ({
  isAuthenticated: false,
  riderId: null,
  phoneNumber: null,
  name: null,
  status: null,
  authToken: null,

  setAuth: (data) =>
    set({
      isAuthenticated: true,
      riderId: data.riderId,
      phoneNumber: data.phoneNumber,
      name: data.name,
      status: data.status,
      authToken: data.tokens.accessToken,
    }),

  clearAuth: () =>
    set({
      isAuthenticated: false,
      riderId: null,
      phoneNumber: null,
      name: null,
      status: null,
      authToken: null,
    }),

  updateAuthToken: (token) =>
    set({
      authToken: token,
    }),
});

