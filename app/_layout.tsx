import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { Theme } from '../src/constants/Theme';
import { PaymentProvider } from '../src/contexts/PaymentContext';
import { UserProvider } from '../src/contexts';
import { useFonts } from '../src/hooks/useFonts';

export const unstable_settings = {
  initialRouteName: 'splash',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const fontsLoaded = useFonts();
  const [fontLoadTimeout, setFontLoadTimeout] = useState(false);

  // Handle unhandled promise rejections (e.g., keep-awake errors)
  useEffect(() => {
    // Suppress console errors for keep-awake issues (non-critical)
    const originalError = console.error;
    console.error = (...args: any[]) => {
      const errorMessage = args.join(' ');
      if (
        errorMessage.includes('keep awake') ||
        errorMessage.includes('keep-awake') ||
        errorMessage.includes('Unable to activate keep awake')
      ) {
        // Silently ignore keep-awake errors - they're not critical
        return;
      }
      // Call original console.error for other errors
      originalError.apply(console, args);
    };

    // Also handle global error handler if available
    try {
      const ErrorUtils = require('react-native')?.ErrorUtils;
      if (ErrorUtils && typeof ErrorUtils.getGlobalHandler === 'function') {
        const originalHandler = ErrorUtils.getGlobalHandler();

        const handleError = (error: Error, isFatal?: boolean) => {
          // Suppress keep-awake errors as they're not critical
          if (
            error?.message?.includes('keep awake') ||
            error?.message?.includes('keep-awake') ||
            error?.message?.includes('Unable to activate keep awake')
          ) {
            // Silently ignore - this is a non-critical development warning
            return;
          }
          // Call original handler for other errors
          if (originalHandler) {
            originalHandler(error, isFatal);
          }
        };

        ErrorUtils.setGlobalHandler(handleError);

        return () => {
          console.error = originalError;
          if (ErrorUtils && typeof ErrorUtils.setGlobalHandler === 'function') {
            ErrorUtils.setGlobalHandler(originalHandler);
          }
        };
      }
    } catch (e) {
      // ErrorUtils not available, just restore console.error
    }

    return () => {
      console.error = originalError;
    };
  }, []);

  // Fallback timeout: if fonts don't load within 5 seconds, proceed anyway
  useEffect(() => {
    const timer = setTimeout(() => {
  if (!fontsLoaded) {
        console.warn('Font loading timeout - proceeding without fonts');
        setFontLoadTimeout(true);
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  // Show loading screen only if fonts haven't loaded AND timeout hasn't occurred
  if (!fontsLoaded && !fontLoadTimeout) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Theme.colors.primary} />
        <StatusBar style="auto" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <UserProvider>
        <PaymentProvider>
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack>
          {/* Entry point */}
          <Stack.Screen name="index" options={{ headerShown: false }} />
          
          {/* Onboarding Flow */}
          <Stack.Screen name="splash" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="otp" options={{ headerShown: false }} />
          <Stack.Screen name="search-location" options={{ headerShown: false }} />
          <Stack.Screen name="select-hub" options={{ headerShown: false }} />
          <Stack.Screen name="vehicle-details" options={{ headerShown: false }} />
          <Stack.Screen name="profile-photo" options={{ headerShown: false }} />
          <Stack.Screen name="personal-details" options={{ headerShown: false }} />
          <Stack.Screen name="kyc-upload" options={{ headerShown: false }} />
          <Stack.Screen name="aadhar-upload" options={{ headerShown: false }} />
          <Stack.Screen name="pan-upload" options={{ headerShown: false }} />
          <Stack.Screen name="driving-license-upload" options={{ headerShown: false }} />
          <Stack.Screen name="vehicle-rc-upload" options={{ headerShown: false }} />
          <Stack.Screen name="vehicle-insurance-upload" options={{ headerShown: false }} />
          <Stack.Screen name="document-view" options={{ headerShown: false }} />
          <Stack.Screen name="verification" options={{ headerShown: false }} />
          <Stack.Screen name="verification-success" options={{ headerShown: false }} />
          <Stack.Screen name="training-kit" options={{ headerShown: false }} />
          
          {/* Main App */}
          <Stack.Screen name="home" options={{ headerShown: false }} />
          <Stack.Screen name="slot-change" options={{ headerShown: false }} />
          <Stack.Screen name="floating-cash" options={{ headerShown: false }} />
          <Stack.Screen name="deposit-cash" options={{ headerShown: false }} />
          <Stack.Screen 
            name="accepted-order" 
            options={{ 
              headerShown: false,
              animation: 'none',
            }} 
          />
          <Stack.Screen 
            name="order-details" 
            options={{ 
              headerShown: false,
            }} 
          />
          <Stack.Screen 
            name="verify-hub-items" 
            options={{ 
              headerShown: false,
            }} 
          />
          <Stack.Screen 
            name="delivery" 
            options={{ 
              headerShown: false,
            }} 
          />
          <Stack.Screen 
            name="handover-order" 
            options={{ 
              headerShown: false,
            }} 
          />
          <Stack.Screen name="earnings" options={{ headerShown: false }} />
          <Stack.Screen name="history" options={{ headerShown: false }} />
          <Stack.Screen name="profile" options={{ headerShown: false }} />
          <Stack.Screen name="edit-profile" options={{ headerShown: false }} />
          <Stack.Screen name="my-documents" options={{ headerShown: false }} />
          <Stack.Screen name="payment-details" options={{ headerShown: false }} />
          <Stack.Screen name="update-payment-details" options={{ headerShown: false }} />
          <Stack.Screen name="help-support" options={{ headerShown: false }} />
          <Stack.Screen name="chat" options={{ headerShown: false }} />
          <Stack.Screen name="payment-issues" options={{ headerShown: false }} />
          <Stack.Screen name="payment-faq-not-received" options={{ headerShown: false }} />
          <Stack.Screen name="payment-faq-wrong-amount" options={{ headerShown: false }} />
          <Stack.Screen name="payment-faq-delays" options={{ headerShown: false }} />
          <Stack.Screen name="delivery-issues" options={{ headerShown: false }} />
          <Stack.Screen name="delivery-faq-customer-not-available" options={{ headerShown: false }} />
          <Stack.Screen name="delivery-faq-wrong-address" options={{ headerShown: false }} />
          <Stack.Screen name="delivery-faq-cancellation" options={{ headerShown: false }} />
          <Stack.Screen name="delivery-faq-delays" options={{ headerShown: false }} />
          <Stack.Screen name="delivery-faq-damaged-items" options={{ headerShown: false }} />
          <Stack.Screen name="account-documents" options={{ headerShown: false }} />
          <Stack.Screen name="account-faq-profile-verification" options={{ headerShown: false }} />
          <Stack.Screen name="account-faq-kyc-documents" options={{ headerShown: false }} />
          <Stack.Screen name="account-faq-suspension" options={{ headerShown: false }} />
          <Stack.Screen name="account-faq-update-profile" options={{ headerShown: false }} />
          <Stack.Screen name="app-issues" options={{ headerShown: false }} />
          <Stack.Screen name="app-faq-login" options={{ headerShown: false }} />
          <Stack.Screen name="app-faq-crashes" options={{ headerShown: false }} />
          <Stack.Screen name="terms-conditions" options={{ headerShown: false }} />
          <Stack.Screen name="privacy-policy" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          </Stack>
          <StatusBar style="auto" />
          </ThemeProvider>
        </PaymentProvider>
      </UserProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Theme.colors.background,
  },
});
