import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authService } from '../../services/authService';
import { useTheme } from '../../theme/ThemeContext';
import { makeAccessibleButton, makeAccessibleInput } from '../../theme/accessibility';

interface PhoneLoginScreenProps {
  onOTPSent: (phoneNumber: string, sessionId?: string) => void;
  onBiometricLogin?: () => void;
}

export const PhoneLoginScreen: React.FC<PhoneLoginScreenProps> = ({
  onOTPSent,
  onBiometricLogin,
}) => {
  const { colors } = useTheme();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    // Validate phone number
    const validation = authService.validatePhoneNumber(phoneNumber);
    if (!validation.isValid) {
      Alert.alert('Invalid Phone Number', validation.error);
      return;
    }

    setLoading(true);

    try {
      const result = await authService.sendOTP(phoneNumber);
      
      if (result.success) {
        onOTPSent(phoneNumber, result.sessionId);
      } else {
        Alert.alert('Error', result.message || 'Failed to send OTP');
      }
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to send OTP'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatPhoneInput = (text: string) => {
    // Remove all non-digit characters except +
    const cleaned = text.replace(/[^\d+]/g, '');
    setPhoneNumber(cleaned);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text.primary }]} allowFontScaling={true}>Welcome Rider!</Text>
            <Text style={[styles.subtitle, { color: colors.text.secondary }]} allowFontScaling={true}>
              Enter your phone number to get started
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={[styles.label, { color: colors.text.secondary }]} allowFontScaling={true}>Phone Number</Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background.primary,
                  borderColor: colors.border.light,
                  color: colors.text.primary,
                },
              ]}
              placeholder="+91 XXXXX XXXXX"
              placeholderTextColor={colors.text.tertiary}
              value={phoneNumber}
              onChangeText={formatPhoneInput}
              keyboardType="phone-pad"
              autoFocus
              maxLength={13}
              editable={!loading}
              {...makeAccessibleInput(
                "Phone number",
                "Enter your phone number to receive OTP",
                true
              )}
            />

            <Pressable
              style={[
                styles.button,
                {
                  backgroundColor: colors.primary[600],
                  shadowColor: colors.primary[600],
                },
                loading && { backgroundColor: colors.gray[300], shadowOpacity: 0 },
              ]}
              onPress={handleSendOTP}
              disabled={loading || !phoneNumber}
              {...makeAccessibleButton(
                "Send OTP",
                loading ? "Sending OTP" : !phoneNumber ? "Enter phone number first" : "Double tap to send OTP to your phone"
              )}
              accessibilityState={{ disabled: loading || !phoneNumber }}
            >
              {loading ? (
                <ActivityIndicator color={colors.text.inverse} />
              ) : (
                <Text style={[styles.buttonText, { color: colors.text.inverse }]}>Send OTP</Text>
              )}
            </Pressable>

            {onBiometricLogin && (
              <Pressable
                style={styles.biometricButton}
                onPress={onBiometricLogin}
                disabled={loading}
                {...makeAccessibleButton(
                  "Login with biometric authentication",
                  "Double tap to login using fingerprint or face recognition"
                )}
                accessibilityState={{ disabled: loading }}
              >
                <Text style={[styles.biometricText, { color: colors.primary[600] }]} allowFontScaling={true}>
                  🔒 Login with Biometric
                </Text>
              </Pressable>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.text.tertiary }]} allowFontScaling={true}>
              By continuing, you agree to our Terms of Service and Privacy
              Policy
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  form: {
    flex: 1,
    marginTop: 48,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    marginBottom: 24,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  biometricButton: {
    marginTop: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  biometricText: {
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    marginTop: 24,
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});

