import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';

const SENTRY_DSN = Constants.expoConfig?.extra?.sentryDsn || process.env.EXPO_PUBLIC_SENTRY_DSN;

/**
 * Initialize Sentry for error tracking
 */
export function initializeSentry(): void {
  if (!SENTRY_DSN) {
    console.warn('Sentry DSN not configured');
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,
    enableInExpoDevelopment: false,
    debug: __DEV__,
    tracesSampleRate: 1.0,
    enableAutoSessionTracking: true,
    sessionTrackingIntervalMillis: 30000,
  });

  console.log('✅ Sentry initialized');
}

/**
 * Track custom error
 */
export function trackError(error: Error, context?: Record<string, any>): void {
  if (__DEV__) {
    console.error('Error:', error, context);
  }

  Sentry.captureException(error, {
    extra: context,
  });
}

/**
 * Track custom event
 */
export function trackEvent(
  event: string,
  data?: Record<string, any>
): void {
  Sentry.addBreadcrumb({
    category: 'custom',
    message: event,
    level: 'info',
    data,
  });
}

/**
 * Set user context
 */
export function setUserContext(riderId: string, phoneNumber: string): void {
  Sentry.setUser({
    id: riderId,
    username: phoneNumber,
  });
}

/**
 * Clear user context
 */
export function clearUserContext(): void {
  Sentry.setUser(null);
}

/**
 * Track navigation
 */
export function trackNavigation(screenName: string, params?: any): void {
  Sentry.addBreadcrumb({
    category: 'navigation',
    message: `Navigated to ${screenName}`,
    level: 'info',
    data: params,
  });
}

/**
 * Track API call
 */
export function trackAPICall(
  method: string,
  endpoint: string,
  statusCode?: number,
  error?: string
): void {
  Sentry.addBreadcrumb({
    category: 'api',
    message: `${method} ${endpoint}`,
    level: error ? 'error' : 'info',
    data: {
      statusCode,
      error,
    },
  });
}

/**
 * Track performance
 */
export function trackPerformance(operation: string, duration: number): void {
  if (duration > 1000) {
    // Log slow operations
    Sentry.addBreadcrumb({
      category: 'performance',
      message: `Slow operation: ${operation}`,
      level: 'warning',
      data: { duration },
    });
  }
}

