# QuickRider Onboarding Flow

## Complete Navigation Sequence

This document outlines the complete onboarding flow from splash screen to home screen.

---

## 📱 **Flow Sequence**

### **1. Splash Screen** (`/splash`)
**File:** `src/screens/SplashScreen.tsx`
- **Duration:** 2 seconds auto-advance (or tap to skip)
- **Action:** Displays app branding with animated decorative elements
- **Navigation:** `router.replace('/login')` ✅

---

### **2. Login Screen** (`/login`)
**File:** `src/screens/LoginScreen.tsx`
- **Purpose:** Collect phone number for authentication
- **Input:** 
  - Country code selector (default: +91)
  - 10-digit phone number
- **Validation:** 
  - Non-empty phone number
  - Valid format
- **Action:** Tap "Continue" button
- **Navigation:** `router.push('/otp')` with phone number params ✅

---

### **3. OTP Verification Screen** (`/otp`)
**File:** `src/screens/OTPScreen.tsx`
- **Purpose:** Verify phone number with 6-digit OTP
- **Input:** 6 OTP digits (auto-advance on completion)
- **Features:**
  - Auto-focus next input
  - Resend OTP option (30s cooldown)
  - Auto-verify when 6 digits entered
- **Action:** OTP verified automatically
- **Navigation:** `router.replace('/search-location')` ✅

---

### **4. Search Location Screen** (`/search-location`)
**File:** `src/screens/SearchLocationScreen.tsx`
- **Purpose:** Select city where rider wants to deliver
- **Features:**
  - Search cities
  - Popular cities quick select
  - Detect location button
  - All cities list
- **Input:** Select a city (required)
- **Action:** Tap "Continue" button
- **Navigation:** `router.replace('/select-hub')` with city params ✅

---

### **5. Select Hub Screen** (`/select-hub`)
**File:** `src/screens/SelectHubScreen.tsx`
- **Purpose:** Choose dispatch hub/warehouse
- **Features:**
  - List of nearby hubs with distance
  - Use current location
  - Hub details (address, timing, active riders)
- **Input:** Select a hub (required)
- **Action:** Tap "Confirm Hub" button
- **Navigation:** `router.replace('/vehicle-details')` with hub params ✅

---

### **6. Vehicle Details Screen** (`/vehicle-details`)
**File:** `src/screens/VehicleDetailsScreen.tsx`
- **Purpose:** Register vehicle information
- **Input:**
  - Vehicle type selection (Bike, Scooter, Bicycle, E-Bike)
  - Vehicle number (if applicable)
- **Validation:** 
  - Vehicle type required
  - Number plate format (if motorized)
- **Action:** Tap "Continue" button
- **Navigation:** `router.push('/profile-photo')` with vehicle params ✅

---

### **7. Profile Photo Screen** (`/profile-photo`)
**File:** `src/screens/ProfilePhotoScreen.tsx`
- **Purpose:** Capture rider selfie for profile
- **Features:**
  - Camera capture
  - Photo library upload
  - Preview captured photo
  - Retake option
- **Input:** Selfie photo (required)
- **Action:** Tap "Continue" button
- **Navigation:** `router.replace('/kyc-upload')` with photo URI ✅

---

### **8. KYC Upload Screen** (`/kyc-upload`)
**File:** `src/screens/KYCUploadScreen.tsx`
- **Purpose:** Upload all required KYC documents
- **Documents Required:**
  - Aadhar Card (front + back)
  - PAN Card
  - Driving License
  - Vehicle RC (Registration Certificate)
  - Vehicle Insurance
- **Features:**
  - Camera capture or file upload
  - Document status tracking
  - Progress indicator
- **Validation:** All documents must be uploaded
- **Action:** Tap "Submit Documents" button
- **Navigation:** `router.push('/verification')` ✅

---

### **9. Verification Screen** (`/verification`)
**File:** `src/screens/VerificationScreen.tsx`
- **Purpose:** Show documents under review
- **Display:**
  - Verification in progress message
  - Estimated review time (24-48 hours)
  - Document checklist
- **Features:**
  - Auto-advance if already verified
  - Manual "Check Status" button
- **Action:** Verification complete (auto or manual check)
- **Navigation:** `router.push('/verification-success')` ✅

---

### **10. Verification Success Screen** (`/verification-success`)
**File:** `src/screens/VerificationSuccessScreen.tsx`
- **Purpose:** Congratulate rider on successful verification
- **Display:**
  - Success checkmark animation
  - Welcome message
  - "Account Verified" status
  - Next steps information
- **Action:** Tap "Continue" button
- **Navigation:** `router.push('/training-kit')` ✅

---

### **11. Training Kit Screen** (`/training-kit`)
**File:** `src/screens/TrainingKitScreen.tsx`
- **Purpose:** Show training materials and onboarding kit
- **Content:**
  - Training videos
  - Safety guidelines
  - Platform tutorial
  - Uniform & kit information
  - Completion checklist
- **Features:**
  - Watch video button
  - Download resources
  - Interactive checklist
- **Action:** Tap "Complete Onboarding" button
- **Navigation:** `router.replace('/home')` ✅

---

### **12. Home Screen** (`/home`)
**File:** `src/screens/HomeScreen.tsx`
- **Purpose:** Main rider dashboard
- **Features:**
  - Online/Offline toggle (48px size)
  - Available orders (hidden when offline/cash limit exceeded)
  - Today's stats
  - Active incentives
  - Quick actions
- **Navigation:** Bottom tab bar for app navigation
- **Status:** **Onboarding Complete** ✅

---

## 🔄 **Complete Flow Diagram**

```
┌─────────────────┐
│  Splash Screen  │ (2s auto)
│   App Branding  │
└────────┬────────┘
         │
         v
┌─────────────────┐
│  Login Screen   │
│ Enter Phone #   │
└────────┬────────┘
         │
         v
┌─────────────────┐
│   OTP Screen    │
│  Verify 6-Digit │
└────────┬────────┘
         │
         v
┌─────────────────┐
│ Search Location │
│  Select City    │
└────────┬────────┘
         │
         v
┌─────────────────┐
│  Select Hub     │
│ Choose Dispatch │
└────────┬────────┘
         │
         v
┌─────────────────┐
│Vehicle Details  │
│Type & Number    │
└────────┬────────┘
         │
         v
┌─────────────────┐
│ Profile Photo   │
│ Capture Selfie  │
└────────┬────────┘
         │
         v
┌─────────────────┐
│  KYC Upload     │
│ Upload Docs     │
│ (5 documents)   │
└────────┬────────┘
         │
         v
┌─────────────────┐
│  Verification   │
│ Review Process  │
└────────┬────────┘
         │
         v
┌─────────────────┐
│ Verification    │
│    Success      │
└────────┬────────┘
         │
         v
┌─────────────────┐
│  Training Kit   │
│ Onboarding Kit  │
└────────┬────────┘
         │
         v
┌─────────────────┐
│  Home Screen    │
│ Main Dashboard  │
│  ✅ COMPLETE    │
└─────────────────┘
```

---

## ✅ **Navigation Status**

| Screen | Route | Navigation Method | Target | Status |
|--------|-------|-------------------|--------|--------|
| Splash | `/splash` | `router.replace()` | `/login` | ✅ Working |
| Login | `/login` | `router.push()` | `/otp` | ✅ Working |
| OTP | `/otp` | `router.replace()` | `/search-location` | ✅ Working |
| Search Location | `/search-location` | `router.replace()` | `/select-hub` | ✅ Working |
| Select Hub | `/select-hub` | `router.replace()` | `/vehicle-details` | ✅ Working |
| Vehicle Details | `/vehicle-details` | `router.push()` | `/profile-photo` | ✅ Working |
| Profile Photo | `/profile-photo` | `router.replace()` | `/kyc-upload` | ✅ Working |
| KYC Upload | `/kyc-upload` | `router.push()` | `/verification` | ✅ Working |
| Verification | `/verification` | `router.push()` | `/verification-success` | ✅ Working |
| Verification Success | `/verification-success` | `router.push()` | `/training-kit` | ✅ Working |
| Training Kit | `/training-kit` | `router.replace()` | `/home` | ✅ Working |

---

## 🔒 **Back Navigation Strategy**

### **Using `router.replace()`:**
- OTP → Search Location (prevents back to OTP)
- Search Location → Select Hub
- Select Hub → Vehicle Details
- Profile Photo → KYC Upload (prevents back to photo)
- Training Kit → Home (prevents back to training)

### **Using `router.push()`:**
- Login → OTP (allows back for phone number edit)
- Vehicle Details → Profile Photo
- KYC Upload → Verification
- Verification → Success
- Success → Training Kit

This prevents users from accidentally going back mid-onboarding while allowing intentional navigation where needed.

---

## 📊 **Onboarding Completion Tracking**

```typescript
interface OnboardingProgress {
  phoneVerified: boolean;      // After OTP
  citySelected: boolean;        // After Search Location
  hubSelected: boolean;         // After Select Hub
  vehicleRegistered: boolean;   // After Vehicle Details
  photoUploaded: boolean;       // After Profile Photo
  documentsUploaded: boolean;   // After KYC Upload
  verified: boolean;            // After Verification
  trainingComplete: boolean;    // After Training Kit
  onboardingComplete: boolean;  // After reaching Home
}
```

---

## 🎯 **Key Features**

✅ **Seamless flow** - Each screen progresses logically to next  
✅ **Data persistence** - Params passed between screens  
✅ **Prevent back** - Strategic use of replace() vs push()  
✅ **Validation** - Each screen validates before allowing continue  
✅ **Accessibility** - All buttons have proper labels  
✅ **WCAG AA** - Color contrast and text sizes compliant  
✅ **44px touch targets** - All buttons meet minimum size  
✅ **4px spacing** - Consistent spacing throughout  

---

## 🚀 **Testing the Complete Flow**

1. Start app → Splash screen (2s)
2. Auto-navigate to Login
3. Enter phone → Go to OTP
4. Enter OTP → Go to Search Location
5. Select city → Go to Select Hub
6. Choose hub → Go to Vehicle Details
7. Enter vehicle info → Go to Profile Photo
8. Capture photo → Go to KYC Upload
9. Upload 5 documents → Go to Verification
10. Verification in progress → Go to Success
11. Success message → Go to Training Kit
12. Complete training → Go to Home ✅

**Total Steps:** 11 screens
**Estimated Time:** 5-10 minutes for complete onboarding

---

**Last Updated:** December 4, 2024
**Status:** ✅ All navigation flows verified and working

