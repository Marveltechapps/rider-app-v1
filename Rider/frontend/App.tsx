import Constants from "expo-constants";
import * as Location from "expo-location";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native";
import * as Sentry from "@sentry/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "./src/setup/fontPolyfill";
import { PhoneLoginScreen } from "./src/screens/auth/PhoneLoginScreen";
import { OTPVerificationScreen } from "./src/screens/auth/OTPVerificationScreen";
import { RiderOrdersScreen } from "./src/screens/RiderOrdersScreen";
import { RiderOrderDetailScreen } from "./src/screens/RiderOrderDetailScreen";
import { Icon } from "./src/components/Icon";
import type { IconSymbol } from "./src/theme/iconography";
import { ThemeProvider, useTheme } from "./src/theme/ThemeContext";
import { RiderDashboardScreen } from "./src/screens/RiderDashboardScreen";
import { EarningsScreen } from "./src/screens/EarningsScreen";
import { AdvancedEarningsScreen } from "./src/screens/earnings/AdvancedEarningsScreen";
import { InstantPayoutScreen } from "./src/screens/earnings/InstantPayoutScreen";
import { PayoutRequestScreen } from "./src/screens/PayoutRequestScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { IncidentScreen } from "./src/screens/IncidentScreen";
import { HelpCenterScreen } from "./src/screens/support/HelpCenterScreen";
import { LiveChatScreen } from "./src/screens/support/LiveChatScreen";
import { AchievementsScreen } from "./src/screens/gamification/AchievementsScreen";
import { LeaderboardScreen } from "./src/screens/gamification/LeaderboardScreen";
import { LevelProgressScreen } from "./src/screens/gamification/LevelProgressScreen";
import { PerformanceScreen } from "./src/screens/PerformanceScreen";
import { HeatmapScreen } from "./src/screens/analytics/HeatmapScreen";
import { authService, type RiderAuthData } from "./src/services/authService";
import { riderService, type RiderProfile } from "./src/services/riderService";
import { getRiderOrders, type Order } from "./src/services/orderService";
import { secureStorage } from "./src/utils/secureStorage";
import { InventoryScreen } from "./src/screens/operations/InventoryScreen";
import { InventoryDetailScreen } from "./src/screens/operations/InventoryDetailScreen";
import { FulfillmentScreen } from "./src/screens/operations/FulfillmentScreen";
import { WarehouseOverviewScreen } from "./src/screens/operations/WarehouseOverviewScreen";
import { NavigationScreen } from "./src/screens/NavigationScreen";
import { OrderAcceptanceScreen } from "./src/screens/OrderAcceptanceScreen";
import { OnboardingScreen, isOnboardingCompleted } from "./src/screens/onboarding/OnboardingScreen";
import { TransactionHistoryScreen } from "./src/screens/earnings/TransactionHistoryScreen";
import { PaymentMethodsScreen } from "./src/screens/profile/PaymentMethodsScreen";
import { VideoTutorialsScreen } from "./src/screens/support/VideoTutorialsScreen";
import { TicketTrackingScreen } from "./src/screens/support/TicketTrackingScreen";

const sentryIntegrations: any[] = [];
const sentryRuntime = Sentry as any;

if (typeof sentryRuntime.mobileReplayIntegration === "function") {
  sentryIntegrations.push(sentryRuntime.mobileReplayIntegration());
}

if (typeof sentryRuntime.feedbackIntegration === "function") {
  sentryIntegrations.push(sentryRuntime.feedbackIntegration());
}

Sentry.init({
  dsn: "https://5ac18195d8bc47b9022a559214dd958b@o4510362080051200.ingest.us.sentry.io/4510362085359616",

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // Configure Session Replay
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1,
  integrations: sentryIntegrations,

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // spotlight: __DEV__,
} as any);

type RiderStatus = "pending" | "approved" | "active" | "inactive";
type Availability = "available" | "busy" | "offline";
type Screen =
  | "dashboard"
  | "orders"
  | "orderDetail"
  | "earnings"
  | "advancedEarnings"
  | "instantPayout"
  | "payoutRequest"
  | "transactionHistory"
  | "paymentMethods"
  | "profile"
  | "incident"
  | "helpCenter"
  | "liveChat"
  | "videoTutorials"
  | "ticketTracking"
  | "achievements"
  | "leaderboard"
  | "levels"
  | "performance"
  | "heatmap"
  | "inventory"
  | "inventoryDetail"
  | "fulfillment"
  | "warehouses"
  | "orderAcceptance"
  | "navigation";
type AuthStep = "loading" | "phone" | "otp" | "authenticated";
// Only allow auth bypass in development
const BYPASS_AUTH = __DEV__ && (process.env.EXPO_PUBLIC_BYPASS_AUTH === 'true' || false);
type RootTabKey = "dashboard" | "orders" | "operations" | "earnings" | "profile" | "support";
type NavigationContext = {
  orderId?: string;
  destination: { lat: number; lng: number };
  address: string;
};

type Rider = {
  riderId: string;
  name: string;
  phoneNumber: string;
  status: RiderStatus;
  availability: Availability;
  currentShift?: {
    shiftId: string;
    warehouseCode: string;
    startedAt: string;
  };
  stats: {
    totalDeliveries: number;
    completedDeliveries: number;
  };
  earnings: {
    totalEarned: number;
    pendingAmount: number;
  };
};
const DEMO_RIDER: Rider = {
  riderId: "demo-rider",
  name: "Demo Rider",
  phoneNumber: "+910000000000",
  status: "approved",
  availability: "available",
  currentShift: {
    shiftId: "shift-demo",
    warehouseCode: "wh-blr-demo",
    startedAt: new Date().toISOString(),
  },
  stats: { totalDeliveries: 42, completedDeliveries: 40 },
  earnings: { totalEarned: 12500, pendingAmount: 320 },
};

const normalizeAvailability = (value: string): Availability => {
  if (value === "online") return "available";
  if (value === "offline") return "offline";
  if (value === "busy") return "busy";
  return "offline";
};

const mapProfileToRider = (profile: RiderProfile): Rider => ({
  riderId: profile.riderId,
  name: profile.name,
  phoneNumber: profile.phoneNumber,
  status: (profile.status as RiderStatus) ?? "pending",
  availability: normalizeAvailability(profile.availability),
  currentShift: profile.currentShift
    ? {
        shiftId: profile.currentShift.shiftId,
        warehouseCode: profile.currentShift.warehouseCode,
        startedAt: profile.currentShift.startedAt,
      }
    : undefined,
  stats: {
    totalDeliveries: profile.stats.totalDeliveries ?? 0,
    completedDeliveries: profile.stats.completedDeliveries ?? 0,
  },
  earnings: {
    totalEarned: profile.earnings.totalEarned ?? 0,
    pendingAmount: profile.earnings.pendingAmount ?? 0,
  },
});

const getPlatformLocalhost = () => {
  if (Platform.OS === "android") {
    return "10.0.2.2";
  }
  if (Platform.OS === "ios") {
    return "127.0.0.1";
  }
  return "localhost";
};

const normalizeBaseUrl = (url?: string) => {
  if (!url || url.trim().length === 0) {
    return `http://${getPlatformLocalhost()}:5001`;
  }

  if (url.includes("localhost") || url.includes("127.0.0.1")) {
    const platformHost = getPlatformLocalhost();
    return url
      .replace("localhost", platformHost)
      .replace("127.0.0.1", platformHost);
  }

  return url;
};

const getApiBaseUrl = () => {
  const expoExtra = Constants.expoConfig?.extra as
    | { apiBaseUrl?: string }
    | undefined;
  const configuredUrl =
    expoExtra?.apiBaseUrl ?? process.env.EXPO_PUBLIC_API_BASE_URL;

  return normalizeBaseUrl(configuredUrl);
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "500",
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12,
  },
  subheading: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  button: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 8,
  },
  buttonText: {
    fontWeight: "600",
    fontSize: 16,
  },
  mutedText: {
    fontSize: 14,
    marginBottom: 8,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 12,
  },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
  },
  tabText: {
    fontSize: 12,
    marginTop: 4,
  },
  tabTextActive: {
    fontWeight: "600",
  },
  statusBanner: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 10,
    borderWidth: 1,
  },
  statusBannerText: {
    fontWeight: "600",
    marginBottom: 4,
  },
  statusBannerDismiss: {
    fontSize: 12,
  },
});

const RootApp = () => {
  const { colors, isDark } = useTheme();
  const apiBaseUrl = getApiBaseUrl();

  const [rider, setRider] = useState<Rider | null>(null);
  const [loading, setLoading] = useState(false);
  const [authStep, setAuthStep] = useState<AuthStep>("loading");
  const [pendingPhoneNumber, setPendingPhoneNumber] = useState<string | null>(null);
  const [pendingSessionId, setPendingSessionId] = useState<string | undefined>(undefined);
  const [currentScreen, setCurrentScreen] = useState<Screen>("dashboard");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [activeWarehouse, setActiveWarehouse] = useState<string | undefined>(undefined);
  const [selectedInventoryItemId, setSelectedInventoryItemId] = useState<string | null>(null);
  const [navigationContext, setNavigationContext] = useState<NavigationContext | null>(null);
  const [pendingAssignment, setPendingAssignment] = useState<Order | null>(null);
  const [resumeScreen, setResumeScreen] = useState<Screen>("dashboard");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingChecked, setOnboardingChecked] = useState(false);
  const currentScreenRef = useRef<Screen>("dashboard");

  useEffect(() => {
    currentScreenRef.current = currentScreen;
  }, [currentScreen]);

  useEffect(() => {
    if (rider?.currentShift?.warehouseCode) {
      setActiveWarehouse((prev) => prev ?? rider.currentShift?.warehouseCode);
    }
  }, [rider?.currentShift?.warehouseCode]);

  const handleOTPSent = useCallback((phone: string, sessionId?: string) => {
    setPendingPhoneNumber(phone);
    setPendingSessionId(sessionId);
    setAuthStep("otp");
  }, []);

  const fetchAndSetRider = useCallback(
    async (accessToken: string, riderId: string) => {
      const profile = await riderService.getProfile(accessToken, riderId);
      setToken(accessToken);
      setRider(mapProfileToRider(profile));
      setActiveWarehouse(profile.currentShift?.warehouseCode ?? undefined);
      setAuthStep("authenticated");
      setPendingPhoneNumber(null);
      setPendingSessionId(undefined);
    },
    []
  );

  const handleOTPVerified = useCallback(
    async (authData: RiderAuthData) => {
      try {
        const accessToken = authData.tokens.accessToken;
        if (!accessToken) {
          throw new Error("Missing access token");
        }
        await fetchAndSetRider(accessToken, authData.riderId);
      } catch (error) {
        Alert.alert(
          "Login Failed",
          error instanceof Error ? error.message : "Unable to complete login"
        );
        setAuthStep("phone");
      }
    },
    [fetchAndSetRider]
  );

  const handleResendOTP = useCallback(async () => {
    if (!pendingPhoneNumber) {
      return;
    }

    try {
      const result = await authService.sendOTP(pendingPhoneNumber);
      setPendingSessionId(result.sessionId);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to resend OTP"
      );
    }
  }, [pendingPhoneNumber]);

  const handleBackToPhone = useCallback(() => {
    setAuthStep("phone");
  }, []);

  const handleBiometricLogin = useCallback(async () => {
    try {
      const result = await authService.loginWithBiometric();
      if (!result?.tokens.accessToken) {
        throw new Error("Biometric login failed");
      }
      await fetchAndSetRider(result.tokens.accessToken, result.riderId);
    } catch (error) {
      Alert.alert(
        "Biometric Login Failed",
        error instanceof Error ? error.message : "Unable to login with biometrics"
      );
    }
  }, [fetchAndSetRider]);

  const renderAuthContent = () => {
    const { colors: themeColors } = useTheme();
    if (authStep === "loading") {
      return (
        <SafeAreaProvider>
          <SafeAreaView style={[styles.safeArea, styles.centerContent, { backgroundColor: themeColors.background.tertiary }]}>
            <ActivityIndicator size="large" color={themeColors.primary[600]} />
            <Text style={[styles.loadingText, { color: themeColors.text.secondary }]}>Loading...</Text>
          </SafeAreaView>
        </SafeAreaProvider>
      );
    }

    if (authStep === "phone") {
      return (
        <SafeAreaProvider>
          <PhoneLoginScreen
            onOTPSent={handleOTPSent}
            onBiometricLogin={handleBiometricLogin}
          />
        </SafeAreaProvider>
      );
    }

    if (authStep === "otp" && pendingPhoneNumber) {
      return (
        <SafeAreaProvider>
          <OTPVerificationScreen
            phoneNumber={pendingPhoneNumber}
            sessionId={pendingSessionId}
            onVerified={handleOTPVerified}
            onBack={handleBackToPhone}
            onResendOTP={handleResendOTP}
          />
        </SafeAreaProvider>
      );
    }

    return null;
  };

  useEffect(() => {
    const bootstrapAuth = async () => {
      if (BYPASS_AUTH) {
        setRider(DEMO_RIDER);
        setToken("demo-token");
        setAuthStep("authenticated");
        // Check onboarding for demo mode too
        const completed = await isOnboardingCompleted();
        setShowOnboarding(!completed);
        setOnboardingChecked(true);
        return;
      }
      try {
        const [storedToken, storedRiderId] = await Promise.all([
          secureStorage.getAuthToken(),
          secureStorage.getRiderId(),
        ]);

        if (storedToken && storedRiderId) {
          try {
            await fetchAndSetRider(storedToken, storedRiderId);
            // Check onboarding after successful auth
            const completed = await isOnboardingCompleted();
            setShowOnboarding(!completed);
            setOnboardingChecked(true);
            return;
          } catch (profileError) {
            // If profile fetch fails, try to refresh token
            console.warn("Failed to fetch profile, attempting token refresh:", profileError);
            try {
              const refreshed = await authService.refreshToken();
              if (refreshed.accessToken) {
                await fetchAndSetRider(refreshed.accessToken, storedRiderId);
                // Check onboarding after successful auth
                const completed = await isOnboardingCompleted();
                setShowOnboarding(!completed);
                setOnboardingChecked(true);
                return;
              }
            } catch (refreshError) {
              console.error("Token refresh failed:", refreshError);
            }
            // If refresh fails, clear storage and show login
            await secureStorage.clearAll();
            setAuthStep("phone");
            setOnboardingChecked(true);
            return;
          }
        }
      } catch (error) {
        console.error("Failed to restore session:", error);
        await secureStorage.clearAll();
      }

      setAuthStep("phone");
      setOnboardingChecked(true);
    };

    bootstrapAuth();
  }, [fetchAndSetRider]);

  // Start shift
  const handleStartShift = useCallback(async () => {
    if (!rider) return;

    setLoading(true);

    if (BYPASS_AUTH) {
      setRider((prev) =>
        prev
          ? {
              ...prev,
              status: "active",
              availability: "available",
              currentShift: {
                shiftId: prev.currentShift?.shiftId ?? "demo-shift",
                warehouseCode: prev.currentShift?.warehouseCode ?? "wh-blr-demo",
                startedAt: new Date().toISOString(),
              },
            }
          : prev
      );
      setStatusMessage("✅ Demo shift started locally");
      setLoading(false);
      return;
    }

    try {
      const warehouseCode = "wh-blr-hsr"; // Default warehouse
      const response = await fetch(
        `${apiBaseUrl}/api/delivery/riders/${rider.riderId}/shift/start`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ warehouseCode }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to start shift");
      }

      setRider(result.rider);
      setStatusMessage("✅ Shift started successfully!");
    } catch (error) {
      Alert.alert("Error", error instanceof Error ? error.message : "Failed to start shift");
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, rider]);

  // End shift
  const handleEndShift = useCallback(async () => {
    if (!rider) return;

    setLoading(true);

    if (BYPASS_AUTH) {
      setRider((prev) =>
        prev
          ? {
              ...prev,
              availability: "available",
              currentShift: undefined,
            }
          : prev
      );
      setStatusMessage("✅ Demo shift ended");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/delivery/riders/${rider.riderId}/shift/end`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to end shift");
      }

      setRider(result.rider);
      setStatusMessage("✅ Shift ended. Great work today!");
    } catch (error) {
      Alert.alert("Error", error instanceof Error ? error.message : "Failed to end shift");
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, rider]);

  // Toggle availability
  const toggleAvailability = useCallback(async () => {
    if (!rider || rider.availability === "offline") return;

    const newAvailability = rider.availability === "available" ? "busy" : "available";
    setLoading(true);

    if (BYPASS_AUTH) {
      setRider((prev) =>
        prev
          ? {
              ...prev,
              availability: newAvailability,
            }
          : prev
      );
      setStatusMessage(`⚙️ Demo availability set to ${newAvailability}`);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/delivery/riders/${rider.riderId}/availability`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ availability: newAvailability }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update availability");
      }

      setRider(result.rider);
    } catch (error) {
      Alert.alert("Error", error instanceof Error ? error.message : "Failed to update");
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, rider]);

  const refreshRiderProfile = useCallback(async () => {
    if (token && rider && !BYPASS_AUTH) {
      try {
        await fetchAndSetRider(token, rider.riderId);
      } catch (error) {
        console.error("Failed to refresh rider profile:", error);
      }
    }
  }, [fetchAndSetRider, rider, token]);

  useEffect(() => {
    if (!token || !rider || BYPASS_AUTH) {
      return;
    }

    let cancelled = false;

    const pollAssignments = async () => {
      try {
        const orders = await getRiderOrders(rider.riderId, token);
        if (cancelled) {
          return;
        }
        const awaitingAcceptance = orders.find(
          (order) => order.status === "assigned" && !order.riderAssignment?.acceptedAt
        );
        if (awaitingAcceptance && awaitingAcceptance._id !== pendingAssignment?._id) {
          setResumeScreen(currentScreenRef.current);
          setPendingAssignment(awaitingAcceptance);
          setCurrentScreen("orderAcceptance");
        }
      } catch (error) {
        console.warn("Failed to poll assignments", error);
      }
    };

    pollAssignments();
    const interval = setInterval(pollAssignments, 20000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [token, rider?.riderId, pendingAssignment?._id]);

  useEffect(() => {
    if (currentScreen === "navigation" && !navigationContext) {
      setCurrentScreen(resumeScreen);
    }
    if (currentScreen === "orderAcceptance" && !pendingAssignment) {
      setCurrentScreen(resumeScreen);
    }
  }, [currentScreen, navigationContext, pendingAssignment, resumeScreen]);

  // Request location permissions and start tracking when shift is active
  useEffect(() => {
    if (BYPASS_AUTH) {
      return;
    }

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location access is required for delivery tracking");
        return;
      }

      // Request background location permission
      const { status: bgStatus } = await Location.requestBackgroundPermissionsAsync();
      if (bgStatus !== "granted") {
        console.warn("Background location permission not granted");
      }
    })();
  }, []);

  // Start location tracking when shift is active
  useEffect(() => {
    if (BYPASS_AUTH) {
      return;
    }

    if (!rider?.currentShift || rider.availability === "offline") {
      return;
    }

    let locationSubscription: Location.LocationSubscription | null = null;

    const startTracking = async () => {
      try {
        locationSubscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 15000, // Every 15 seconds
            distanceInterval: 50, // Or every 50 meters
          },
          async (location) => {
            const { latitude, longitude } = location.coords;
            
            // Send location to backend
            try {
              await fetch(`${apiBaseUrl}/api/delivery/riders/${rider.riderId}/location`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ lat: latitude, lng: longitude }),
              });
            } catch (error) {
              console.error("Failed to update location:", error);
            }
          }
        );
      } catch (error) {
        console.error("Failed to start location tracking:", error);
      }
    };

    startTracking();

    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, [rider?.currentShift, rider?.availability, rider?.riderId, apiBaseUrl]);

  if (!BYPASS_AUTH && (authStep !== "authenticated" || !rider || !token)) {
    return renderAuthContent();
  }

  if (!rider) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={[styles.safeArea, styles.centerContent, { backgroundColor: colors.background.tertiary }]}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]} allowFontScaling={true}>Loading rider profile...</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // Show onboarding if not completed and checked
  if (onboardingChecked && showOnboarding) {
    return (
      <SafeAreaProvider>
        <OnboardingScreen
          onComplete={() => {
            setShowOnboarding(false);
          }}
          onSkip={() => {
            setShowOnboarding(false);
          }}
        />
      </SafeAreaProvider>
    );
  }

  const handleOrderSelect = (orderId: string) => {
    setSelectedOrderId(orderId);
    setCurrentScreen("orderDetail");
  };

  const handleBack = () => {
    setSelectedOrderId(null);
    setCurrentScreen("orders");
  };

  const goToDashboard = () => {
    setSelectedOrderId(null);
    setCurrentScreen("dashboard");
  };

  const goToOrders = () => {
    setSelectedOrderId(null);
    setCurrentScreen("orders");
  };

  const goToInventory = () => {
    setSelectedInventoryItemId(null);
    setCurrentScreen("inventory");
  };

  const goToFulfillment = () => {
    setCurrentScreen("fulfillment");
  };

  const goToWarehouses = () => {
    setCurrentScreen("warehouses");
  };

  const handleInventoryItemSelect = (itemId: string) => {
    setSelectedInventoryItemId(itemId);
    setCurrentScreen("inventoryDetail");
  };

  const handleStartNavigation = (context: NavigationContext) => {
    setResumeScreen(currentScreenRef.current);
    setNavigationContext(context);
    setCurrentScreen("navigation");
  };

  const handleNavigationArrived = () => {
    setNavigationContext(null);
    setCurrentScreen("orders");
  };

  const handleNavigationCancelled = () => {
    setNavigationContext(null);
    setCurrentScreen(resumeScreen);
  };

  const handleAssignmentAccepted = () => {
    setPendingAssignment(null);
    setCurrentScreen("orders");
  };

  const handleAssignmentRejected = () => {
    setPendingAssignment(null);
    setCurrentScreen(resumeScreen);
  };

  const handleAssignmentTimeout = () => {
    setPendingAssignment(null);
    setCurrentScreen(resumeScreen);
  };

  const normalizeAmountToPaise = (value: number) => {
    if (!Number.isFinite(value)) {
      return 0;
    }
    return value < 1_000 ? Math.round(value * 100) : Math.round(value);
  };

  const renderContent = () => {
    if (!token || !rider) {
      return (
        <View style={[styles.centerContent, { backgroundColor: colors.background.tertiary }]}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]}>Loading rider experience...</Text>
        </View>
      );
    }

    const pendingBalancePaise = normalizeAmountToPaise(rider.earnings.pendingAmount ?? 0);

    switch (currentScreen) {
      case "orderDetail":
        if (!selectedOrderId) {
          return (
            <View style={[styles.centerContent, { backgroundColor: colors.background.tertiary }]}>
              <Text style={[styles.heading, { color: colors.text.primary }]}>No order selected</Text>
              <Pressable style={[styles.button, { backgroundColor: colors.primary[600] }]} onPress={goToOrders}>
                <Text style={[styles.buttonText, { color: colors.text.inverse }]}>View orders</Text>
              </Pressable>
            </View>
          );
        }
        return (
          <RiderOrderDetailScreen
            orderId={selectedOrderId}
            token={token}
            onBack={handleBack}
            onNavigateToDelivery={({ lat, lng, address, orderId }) =>
              handleStartNavigation({
                destination: { lat, lng },
                address,
                orderId,
              })
            }
          />
        );
      case "orders":
        return (
          <RiderOrdersScreen
            riderId={rider.riderId}
            token={token}
            onOrderSelect={handleOrderSelect}
          />
        );
      case "inventory":
        return (
          <InventoryScreen
            warehouseCode={activeWarehouse ?? rider.currentShift?.warehouseCode}
            onBack={goToDashboard}
            onItemSelect={(item) => handleInventoryItemSelect(item.id)}
            onViewFulfillment={goToFulfillment}
          />
        );
      case "inventoryDetail":
        if (!selectedInventoryItemId) {
          return (
            <View style={[styles.centerContent, { backgroundColor: colors.background.tertiary }]}>
              <Text style={[styles.heading, { color: colors.text.primary }]}>Select an inventory item</Text>
              <Pressable style={[styles.button, { backgroundColor: colors.primary[600] }]} onPress={goToInventory}>
                <Text style={[styles.buttonText, { color: colors.text.inverse }]}>Back to inventory</Text>
              </Pressable>
            </View>
          );
        }
        return <InventoryDetailScreen itemId={selectedInventoryItemId} onBack={goToInventory} />;
      case "fulfillment":
        return (
          <FulfillmentScreen
            riderId={rider.riderId}
            warehouseCode={activeWarehouse ?? rider.currentShift?.warehouseCode}
            onBack={goToInventory}
            onOpenOrder={(orderId) => {
              setSelectedOrderId(orderId);
              setCurrentScreen("orderDetail");
            }}
          />
        );
      case "warehouses":
        return (
          <WarehouseOverviewScreen
            currentWarehouse={activeWarehouse ?? rider.currentShift?.warehouseCode}
            onSelectWarehouse={(code) => {
              setActiveWarehouse(code);
              goToInventory();
            }}
            onBack={goToDashboard}
          />
        );
      case "navigation":
        if (!navigationContext) {
          return null;
        }
        return (
          <NavigationScreen
            destination={navigationContext.destination}
            destinationAddress={navigationContext.address}
            onArrived={handleNavigationArrived}
            onCancel={handleNavigationCancelled}
          />
        );
      case "orderAcceptance":
        if (!pendingAssignment) {
          return null;
        }
        return (
          <OrderAcceptanceScreen
            order={pendingAssignment}
            onAccept={handleAssignmentAccepted}
            onReject={handleAssignmentRejected}
            onTimeout={handleAssignmentTimeout}
          />
        );
      case "earnings":
        return (
          <EarningsScreen
            token={token}
            riderId={rider.riderId}
            onRequestPayout={() => setCurrentScreen("payoutRequest")}
            onBack={goToDashboard}
            onViewTransactionHistory={() => setCurrentScreen("transactionHistory")}
          />
        );
      case "advancedEarnings":
        return (
          <AdvancedEarningsScreen
            token={token}
            riderId={rider.riderId}
            onBack={() => setCurrentScreen("earnings")}
            onRequestPayout={() => setCurrentScreen("instantPayout")}
          />
        );
      case "instantPayout":
        return (
          <InstantPayoutScreen
            token={token}
            riderId={rider.riderId}
            availableBalance={pendingBalancePaise}
            onSuccess={async () => {
              await refreshRiderProfile();
              setCurrentScreen("earnings");
            }}
            onBack={() => setCurrentScreen("earnings")}
          />
        );
      case "payoutRequest":
        return (
          <PayoutRequestScreen
            token={token}
            riderId={rider.riderId}
            availableAmount={pendingBalancePaise}
            onSuccess={async () => {
              await refreshRiderProfile();
              setCurrentScreen("earnings");
            }}
            onBack={() => setCurrentScreen("earnings")}
          />
        );
      case "transactionHistory":
        return (
          <TransactionHistoryScreen
            token={token}
            riderId={rider.riderId}
            onBack={() => setCurrentScreen("earnings")}
          />
        );
      case "paymentMethods":
        return (
          <PaymentMethodsScreen
            token={token}
            riderId={rider.riderId}
            onBack={() => setCurrentScreen("profile")}
          />
        );
      case "profile":
        return (
          <ProfileScreen
            token={token}
            riderId={rider.riderId}
            onBack={goToDashboard}
          />
        );
      case "incident":
        return (
          <IncidentScreen
            token={token}
            riderId={rider.riderId}
            onBack={goToDashboard}
          />
        );
      case "helpCenter":
        return (
          <HelpCenterScreen
            onBack={goToDashboard}
            onContactSupport={() => setCurrentScreen("liveChat")}
            onViewVideoTutorials={() => setCurrentScreen("videoTutorials")}
            onViewTickets={() => setCurrentScreen("ticketTracking")}
          />
        );
      case "liveChat":
        return (
          <LiveChatScreen
            token={token}
            riderId={rider.riderId}
            onBack={() => setCurrentScreen("helpCenter")}
          />
        );
      case "videoTutorials":
        return (
          <VideoTutorialsScreen
            onBack={() => setCurrentScreen("helpCenter")}
          />
        );
      case "ticketTracking":
        return (
          <TicketTrackingScreen
            token={token}
            riderId={rider.riderId}
            onBack={() => setCurrentScreen("helpCenter")}
            onCreateTicket={() => setCurrentScreen("liveChat")}
          />
        );
      case "achievements":
        return <AchievementsScreen token={token} onBack={goToDashboard} />;
      case "leaderboard":
        return (
          <LeaderboardScreen
            token={token}
            riderId={rider.riderId}
            onBack={goToDashboard}
          />
        );
      case "levels":
        return <LevelProgressScreen token={token} onBack={goToDashboard} />;
      case "performance":
        return (
          <PerformanceScreen
            token={token}
            riderId={rider.riderId}
            onBack={goToDashboard}
          />
        );
      case "heatmap":
        return (
          <HeatmapScreen
            token={token}
            riderId={rider.riderId}
            onBack={goToDashboard}
          />
        );
      default:
        return (
          <RiderDashboardScreen
            rider={rider}
            onStartShift={handleStartShift}
            onEndShift={handleEndShift}
            onToggleAvailability={toggleAvailability}
            onViewOrders={goToOrders}
            onViewEarnings={() => setCurrentScreen("earnings")}
            onViewProfile={() => setCurrentScreen("profile")}
            onReportIncident={() => setCurrentScreen("incident")}
            onOpenSupport={() => setCurrentScreen("helpCenter")}
            onViewAdvancedEarnings={() => setCurrentScreen("advancedEarnings")}
            onViewInstantPayout={() => setCurrentScreen("instantPayout")}
            onViewGamification={() => setCurrentScreen("achievements")}
            onViewLeaderboard={() => setCurrentScreen("leaderboard")}
            onViewLevels={() => setCurrentScreen("levels")}
            onViewAnalytics={() => setCurrentScreen("performance")}
            onViewHeatmap={() => setCurrentScreen("heatmap")}
            onViewInventory={goToInventory}
            onViewFulfillment={goToFulfillment}
            onViewWarehouses={goToWarehouses}
          />
        );
    }
  };

  const resolveActiveTab = (): RootTabKey => {
    if (["orders", "orderDetail"].includes(currentScreen)) {
      return "orders";
    }
    if (["inventory", "inventoryDetail", "fulfillment", "warehouses"].includes(currentScreen)) {
      return "operations";
    }
    if (["earnings", "advancedEarnings", "instantPayout", "payoutRequest"].includes(currentScreen)) {
      return "earnings";
    }
    if (["profile"].includes(currentScreen)) {
      return "profile";
    }
    if (["helpCenter", "liveChat", "incident"].includes(currentScreen)) {
      return "support";
    }
    return "dashboard";
  };

  const activeTab = resolveActiveTab();

  const tabItems = [
    { key: "dashboard" as RootTabKey, icon: "dashboard" as IconSymbol, label: "Dashboard", action: goToDashboard },
    { key: "orders" as RootTabKey, icon: "orders" as IconSymbol, label: "Orders", action: goToOrders },
    { key: "operations" as RootTabKey, icon: "inventory" as IconSymbol, label: "Ops", action: goToInventory },
    { key: "earnings" as RootTabKey, icon: "earnings" as IconSymbol, label: "Earnings", action: () => setCurrentScreen("earnings") },
    { key: "profile" as RootTabKey, icon: "profile" as IconSymbol, label: "Profile", action: () => setCurrentScreen("profile") },
    { key: "support" as RootTabKey, icon: "support" as IconSymbol, label: "Support", action: () => setCurrentScreen("helpCenter") },
  ];

  const hideTabBar = ["navigation", "orderAcceptance"].includes(currentScreen);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.secondary }]}>
        <StatusBar style={isDark ? "light" : "dark"} />
        <View style={{ flex: 1 }}>
          {renderContent()}
          {statusMessage && (
            <Pressable
              style={[
                styles.statusBanner,
                {
                  backgroundColor: colors.surface.tinted,
                  borderColor: colors.primary[200],
                },
              ]}
              onPress={() => setStatusMessage(null)}
            >
              <Text style={[styles.statusBannerText, { color: colors.primary[800] }]}>{statusMessage}</Text>
              <Text style={[styles.statusBannerDismiss, { color: colors.primary[600] }]}>Tap to dismiss</Text>
            </Pressable>
          )}
          {rider && !hideTabBar && (
            <View
              style={[
                styles.tabBar,
                {
                  backgroundColor: colors.surface.elevated,
                  borderTopColor: colors.border.light,
                },
              ]}
            >
              {tabItems.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <Pressable
                    key={tab.key}
                    style={[
                      styles.tabButton,
                      isActive && { borderTopColor: colors.primary[600] },
                    ]}
                    onPress={tab.action}
                  >
                    <Icon
                      name={tab.icon}
                      size={18}
                      color={isActive ? colors.primary[600] : colors.text.secondary}
                      animated={isActive}
                    />
                    <Text
                      style={[
                        styles.tabText,
                        { color: isActive ? colors.primary[600] : colors.text.secondary },
                        isActive && styles.tabTextActive,
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const App = () => (
  <ThemeProvider>
    <RootApp />
  </ThemeProvider>
);

export default Sentry.wrap(App);
