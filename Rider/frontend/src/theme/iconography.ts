import type { ComponentProps } from "react";
import { Feather } from "@expo/vector-icons";

type FeatherName = ComponentProps<typeof Feather>["name"];

export type IconSymbol =
  | "dashboard"
  | "orders"
  | "earnings"
  | "profile"
  | "support"
  | "alert"
  | "inventory"
  | "fulfillment"
  | "warehouse"
  | "navigation"
  | "chevron-right"
  | "chevron-left"
  | "chevron-down"
  | "message"
  | "bell"
  | "shield"
  | "star"
  | "map"
  | "pulse"
  | "trophy"
  | "crown"
  | "target"
  | "chart"
  | "wallet"
  | "camera"
  | "upload"
  | "phone"
  | "x"
  | "trash-2"
  | "plus"
  | "play";

type IconConfig = {
  name: FeatherName;
  label: string; // Accessibility label
};

/**
 * Icon size scale following 8pt grid system
 * xs: 12px - Small decorative icons
 * sm: 16px - Inline icons, list items
 * md: 20px - Default size, buttons
 * lg: 24px - Section headers, prominent actions
 * xl: 32px - Large feature icons
 * xxl: 48px - Hero icons, empty states
 */
export const iconSizes = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export type IconSize = keyof typeof iconSizes;

export const iconRegistry: Record<IconSymbol, IconConfig> = {
  dashboard: { name: "layout", label: "Dashboard" },
  orders: { name: "package", label: "Orders" },
  earnings: { name: "trending-up", label: "Earnings" },
  profile: { name: "user", label: "Profile" },
  support: { name: "headphones", label: "Support" },
  alert: { name: "alert-triangle", label: "Alert" },
  inventory: { name: "box", label: "Inventory" },
  fulfillment: { name: "truck", label: "Fulfillment" },
  warehouse: { name: "layers", label: "Warehouse" },
  navigation: { name: "navigation", label: "Navigation" },
  "chevron-right": { name: "chevron-right", label: "Go to next" },
  "chevron-left": { name: "chevron-left", label: "Go to previous" },
  "chevron-down": { name: "chevron-down", label: "Expand" },
  message: { name: "message-circle", label: "Message" },
  bell: { name: "bell", label: "Notifications" },
  shield: { name: "shield", label: "Security" },
  star: { name: "star", label: "Star" },
  map: { name: "map", label: "Map" },
  pulse: { name: "activity", label: "Activity" },
  trophy: { name: "award", label: "Trophy" },
  crown: { name: "award", label: "Crown" },
  target: { name: "target", label: "Target" },
  chart: { name: "bar-chart-2", label: "Chart" },
  wallet: { name: "credit-card", label: "Wallet" },
  camera: { name: "camera", label: "Camera" },
  upload: { name: "upload", label: "Upload" },
  phone: { name: "phone", label: "Phone" },
  "x": { name: "x", label: "Close" },
  "trash-2": { name: "trash-2", label: "Delete" },
  "plus": { name: "plus", label: "Add" },
  "play": { name: "play", label: "Play" },
};


