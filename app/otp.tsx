/**
 * OTP Screen Route
 * Entry point for the OTP verification screen
 */

import { useLocalSearchParams } from 'expo-router';
import OTPScreen from '@/src/screens/OTPScreen';

export default function OTP() {
  const { phoneNumber } = useLocalSearchParams<{ phoneNumber?: string }>();
  
  return <OTPScreen phoneNumber={phoneNumber || '+91 98765 43210'} />;
}

