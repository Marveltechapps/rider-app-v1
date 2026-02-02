# Rider App - Troubleshooting Guide

## ✅ ISSUE RESOLVED: expo-sqlite Module Error

### What Was Fixed:
1. ✅ Removed `"type": "module"` from root `package.json` (was causing ES module conflicts)
2. ✅ Updated `app.json` with complete configuration
3. ✅ Installed all dependencies from monorepo root

---

## 🚀 How to Start the App

### Method 1: Using npm script (Recommended)
```bash
cd /Users/muthuramanveerashekar/Desktop/instant-commerce-platform/apps/rider-app
npm start
```

### Method 2: Direct expo command (If npm has issues)
```bash
cd /Users/muthuramanveerashekar/Desktop/instant-commerce-platform/apps/rider-app
./node_modules/.bin/expo start
```

### Method 3: From monorepo root
```bash
cd /Users/muthuramanveerashekar/Desktop/instant-commerce-platform
npm run dev:rider
```

---

## 🐛 Common Issues & Solutions

### Issue 1: expo-sqlite Module Not Found
**Status:** ✅ FIXED
**Solution Applied:** Removed `"type": "module"` from root package.json

**If it happens again:**
```bash
cd /Users/muthuramanveerashekar/Desktop/instant-commerce-platform
rm -rf node_modules package-lock.json
rm -rf apps/rider-app/node_modules apps/rider-app/package-lock.json
npm install
```

---

### Issue 2: npm EPERM Errors
**Cause:** System permissions issue with npm installation

**Solutions:**
1. **Use direct expo command:**
   ```bash
   cd apps/rider-app
   ./node_modules/.bin/expo start
   ```

2. **Fix npm permissions (one-time):**
   ```bash
   sudo chown -R $(whoami) ~/.npm
   sudo chown -R $(whoami) /opt/homebrew/lib/node_modules
   ```

3. **Use yarn instead:**
   ```bash
   npm install -g yarn
   cd apps/rider-app
   yarn install
   yarn start
   ```

---

### Issue 3: EAS Project ID Missing
**For Development:** You don't need EAS project ID to run the app locally!

**To add EAS later:**
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Initialize project
cd apps/rider-app
eas init
```

**Temporary workaround:** Remove EAS config from `app.json`:
```json
{
  "extra": {
    "apiBaseUrl": "http://localhost:5001"
    // Remove eas section for now
  }
}
```

---

### Issue 4: Dependencies Not Installed
```bash
# From monorepo root
cd /Users/muthuramanveerashekar/Desktop/instant-commerce-platform
npm install

# This installs for ALL workspaces
```

---

### Issue 5: Metro Bundler Errors
**Clear Metro cache:**
```bash
cd apps/rider-app
npx expo start --clear
```

**Or manually clear:**
```bash
rm -rf .expo
rm -rf node_modules/.cache
```

---

## ✅ Current Status

**Fixed:** ✅
- expo-sqlite module error resolved
- app.json properly configured
- Dependencies installed

**App Should Now:**
- ✅ Start without errors
- ✅ Show QR code for Expo Go
- ✅ Be accessible on iOS/Android simulators

---

## 🎯 Quick Start Commands

```bash
# Navigate to rider app
cd /Users/muthuramanveerashekar/Desktop/instant-commerce-platform/apps/rider-app

# Start development server
npm start

# In the Expo CLI:
# Press 'i' for iOS simulator
# Press 'a' for Android emulator  
# Press 'w' for web browser
# Scan QR code with Expo Go app on phone
```

---

## 📱 Testing on Physical Device

### iOS:
1. Install **Expo Go** from App Store
2. Scan QR code from terminal
3. App will load on your device

### Android:
1. Install **Expo Go** from Play Store
2. Scan QR code from terminal
3. App will load on your device

---

## 🔧 Environment Setup Checklist

- [x] Dependencies installed (`npm install` from root)
- [x] `app.json` configured
- [x] Module conflicts resolved (removed `"type": "module"`)
- [ ] Google Maps API key (add when ready)
- [ ] Sentry DSN (add when ready)
- [ ] EAS Project ID (add when needed for builds)

**Note:** The last 3 are optional for local development!

---

## 🆘 If Nothing Works

**Nuclear option - Complete reset:**
```bash
# 1. Delete everything
cd /Users/muthuramanveerashekar/Desktop/instant-commerce-platform
rm -rf node_modules package-lock.json
rm -rf apps/rider-app/node_modules apps/rider-app/package-lock.json
rm -rf apps/rider-app/.expo

# 2. Reinstall
npm install

# 3. Start fresh
cd apps/rider-app
./node_modules/.bin/expo start --clear
```

---

## 📞 Additional Help

- Expo Docs: https://docs.expo.dev
- Expo Forums: https://forums.expo.dev
- React Native Docs: https://reactnative.dev

---

**Last Updated:** January 14, 2025
**Status:** Issue Resolved ✅

