# Rider App - Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
cd apps/rider-app
npm install
```

### 2. Configure Environment
Create `app.json` configuration:
```json
{
  "expo": {
    "name": "Rider App",
    "slug": "rider-app",
    "version": "1.0.0",
    "extra": {
      "apiBaseUrl": "http://localhost:5001",
      "eas": {
        "projectId": "your-project-id-here"
      }
    },
    "plugins": [
      "expo-secure-store",
      "expo-sqlite",
      "expo-notifications",
      "expo-local-authentication",
      "expo-location",
      [
        "expo-image-picker",
        {
          "photosPermission": "Allow $(PRODUCT_NAME) to access your photos for delivery proof."
        }
      ]
    ]
  }
}
```

### 3. Run the App
```bash
# Start development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Feature Integration Guide

### Initialize Database
In your main `App.tsx`, initialize the database on app start:

```typescript
import { database } from './src/database/database';
import { syncService } from './src/services/syncService';
import { notificationService } from './src/services/notificationService';

useEffect(() => {
  const initializeApp = async () => {
    // Initialize database
    await database.initialize();
    
    // Initialize notifications
    await notificationService.initialize();
    await notificationService.setupNotificationCategories();
    
    // Start auto-sync
    syncService.startAutoSync();
  };
  
  initializeApp();
  
  return () => {
    syncService.stopAutoSync();
  };
}, []);
```

### Wrap App with Theme Provider
```typescript
import { ThemeProvider } from './src/theme/ThemeContext';
import { ThemeProvider as StoreProvider } from './src/store';

export default function App() {
  return (
    <ThemeProvider>
      <YourAppContent />
    </ThemeProvider>
  );
}
```

### Use Authentication
```typescript
import { useAuth } from './src/store';
import { PhoneLoginScreen } from './src/screens/auth/PhoneLoginScreen';
import { OTPVerificationScreen } from './src/screens/auth/OTPVerificationScreen';

const AuthFlow = () => {
  const { isAuthenticated } = useAuth();
  const [screen, setScreen] = useState('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  
  if (isAuthenticated) {
    return <MainApp />;
  }
  
  if (screen === 'phone') {
    return (
      <PhoneLoginScreen
        onOTPSent={(phone, sessionId) => {
          setPhoneNumber(phone);
          setScreen('otp');
        }}
      />
    );
  }
  
  return (
    <OTPVerificationScreen
      phoneNumber={phoneNumber}
      onVerified={(riderData) => {
        // Handle successful verification
      }}
      onBack={() => setScreen('phone')}
    />
  );
};
```

### Handle Push Notifications
```typescript
import { notificationHandler } from './src/utils/notificationHandler';

useEffect(() => {
  notificationHandler.initialize();
  
  // Handle order assignment
  notificationHandler.registerHandler('notification_tapped', (data) => {
    if (data.type === 'order_assignment') {
      navigation.navigate('OrderDetail', { orderId: data.orderId });
    }
  });
  
  // Handle accept order action
  notificationHandler.registerHandler('accept_order', async (data) => {
    await apiClient.post(`/api/orders/${data.orderId}/accept`);
  });
  
  return () => {
    notificationHandler.cleanup();
  };
}, []);
```

### Use Theme
```typescript
import { useTheme } from './src/theme/ThemeContext';

const MyComponent = () => {
  const { colors, isDark, toggleTheme } = useTheme();
  
  return (
    <View style={{ backgroundColor: colors.background.primary }}>
      <Text style={{ color: colors.text.primary }}>Hello</Text>
      <Button title="Toggle Theme" onPress={toggleTheme} />
    </View>
  );
};
```

## Backend Integration

### Required API Endpoints

The app expects these endpoints to be available:

#### Authentication
```
POST /api/auth/send-otp
POST /api/auth/verify-otp
POST /api/auth/refresh-token
POST /api/auth/logout
```

#### Orders
```
GET  /api/admin/orders?riderId={riderId}
GET  /api/orders/{orderId}
POST /api/orders/{orderId}/accept
POST /api/orders/{orderId}/reject
POST /api/orders/{orderId}/pick
POST /api/orders/{orderId}/out-for-delivery
POST /api/orders/{orderId}/deliver
```

#### Rider
```
GET   /api/delivery/riders/{riderId}
PATCH /api/delivery/riders/{riderId}
POST  /api/delivery/riders/{riderId}/location
POST  /api/delivery/riders/{riderId}/availability
POST  /api/delivery/riders/{riderId}/shift/start
POST  /api/delivery/riders/{riderId}/shift/end
```

#### Notifications
```
POST /api/notifications/register
```

#### Incidents
```
GET  /api/incidents
POST /api/incidents
GET  /api/incidents/{incidentId}
```

## Troubleshooting

### Issue: Database not initializing
**Solution:** Ensure `expo-sqlite` is properly installed and the app has been restarted after installation.

### Issue: Push notifications not working
**Solution:** 
1. Ensure you have a valid EAS project ID in `app.json`
2. Test on a physical device (not simulator)
3. Check notification permissions are granted

### Issue: Offline sync not working
**Solution:**
1. Check network connectivity with NetInfo
2. Verify offline actions are being added to queue
3. Check database permissions

### Issue: Biometric auth not working
**Solution:**
1. Test on physical device (simulators have limited support)
2. Ensure biometric is enrolled on the device
3. Check permissions are granted

## Performance Tips

1. **Enable Hermes:** Already enabled in Expo 51+
2. **Use Production Build:** `expo build` for optimized bundle
3. **Enable RAM Bundles:** For faster app startup
4. **Optimize Images:** Use WebP format, compress before upload
5. **Lazy Load Screens:** Use React.lazy() for screen components

## Security Checklist

- ✅ All tokens stored in SecureStore
- ✅ HTTPS for all API calls
- ✅ Biometric auth optional
- ✅ Auto-logout on token expiry
- ✅ Input validation on all forms
- ✅ SQL injection prevention (parameterized queries)
- ✅ No sensitive data in logs

## Production Deployment

### 1. Update app.json
```json
{
  "expo": {
    "version": "1.0.0",
    "ios": {
      "bundleIdentifier": "com.yourcompany.riderapp",
      "buildNumber": "1"
    },
    "android": {
      "package": "com.yourcompany.riderapp",
      "versionCode": 1
    }
  }
}
```

### 2. Build for Stores
```bash
# iOS
eas build --platform ios

# Android
eas build --platform android
```

### 3. Submit to Stores
```bash
eas submit --platform ios
eas submit --platform android
```

## Monitoring & Analytics

### Setup Sentry
```typescript
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'your-sentry-dsn',
  enableInExpoDevelopment: false,
  debug: __DEV__,
});
```

### Track Events
```typescript
// Track navigation
Sentry.addBreadcrumb({
  category: 'navigation',
  message: 'User navigated to OrderDetail',
  level: 'info',
});

// Track errors
try {
  await dangerousOperation();
} catch (error) {
  Sentry.captureException(error);
}
```

## Support

For issues or questions:
1. Check IMPLEMENTATION_REPORT.md for feature details
2. Review code comments in service files
3. Check Expo documentation: https://docs.expo.dev
4. Review React Native docs: https://reactnative.dev

---

**Last Updated:** 2025-01-14

