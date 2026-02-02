import { StateCreator } from 'zustand';
import { Order } from '../../services/orderService';

export interface OrderState {
  orders: Order[];
  activeOrders: Order[];
  currentOrder: Order | null;
  isLoading: boolean;
  lastSync: Date | null;

  // Actions
  setOrders: (orders: Order[]) => void;
  addOrder: (order: Order) => void;
  updateOrder: (orderId: string, updates: Partial<Order>) => void;
  setCurrentOrder: (order: Order | null) => void;
  setLoading: (loading: boolean) => void;
  clearOrders: () => void;
  setLastSync: (date: Date) => void;
}

export const createOrderSlice: StateCreator<OrderState> = (set) => ({
  orders: [],
  activeOrders: [],
  currentOrder: null,
  isLoading: false,
  lastSync: null,

  setOrders: (orders) =>
    set({
      orders,
      activeOrders: orders.filter(
        (o) => !['delivered', 'cancelled'].includes(o.status)
      ),
    }),

  addOrder: (order) =>
    set((state) => {
      const exists = state.orders.find((o) => o._id === order._id);
      if (exists) return state;

      const newOrders = [order, ...state.orders];
      return {
        orders: newOrders,
        activeOrders: newOrders.filter(
          (o) => !['delivered', 'cancelled'].includes(o.status)
        ),
      };
    }),

  updateOrder: (orderId, updates) =>
    set((state) => {
      const newOrders = state.orders.map((o) =>
        o._id === orderId ? { ...o, ...updates } : o
      );
      return {
        orders: newOrders,
        activeOrders: newOrders.filter(
          (o) => !['delivered', 'cancelled'].includes(o.status)
        ),
        currentOrder:
          state.currentOrder?._id === orderId
            ? { ...state.currentOrder, ...updates }
            : state.currentOrder,
      };
    }),

  setCurrentOrder: (order) => set({ currentOrder: order }),

  setLoading: (isLoading) => set({ isLoading }),

  clearOrders: () =>
    set({
      orders: [],
      activeOrders: [],
      currentOrder: null,
    }),

  setLastSync: (lastSync) => set({ lastSync }),
});

