/**
 * Terms and Conditions Screen Component
 * Displays QuickRider terms and conditions
 * Matches Figma design exactly
 */

import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Text from '../components/common/Text';
import Header from '../components/layout/Header';
import termsStyles from '../styles/termsStyles';

export default function TermsConditionsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={termsStyles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <Header
        title="Terms & Conditions"
        onBack={() => router.back()}
      />
      <ScrollView
        style={termsStyles.scrollView}
        contentContainerStyle={termsStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Last Updated */}
        <View style={termsStyles.updateInfo}>
          <Text variant="bodySm" color="#6A7282" style={termsStyles.updateText}>
            Last updated: December 1, 2024
          </Text>
        </View>

        {/* Introduction */}
        <View style={termsStyles.section}>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            Welcome to QuickRider! By accessing or using our delivery partner platform, you agree to be bound by these Terms and Conditions. Please read them carefully before proceeding.
          </Text>
        </View>

        {/* Section 1: Acceptance of Terms */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            1. Acceptance of Terms
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            By registering as a delivery partner with QuickRider, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions, including our Privacy Policy and any additional guidelines.
          </Text>
        </View>

        {/* Section 2: Eligibility */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            2. Eligibility Requirements
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            To become a QuickRider delivery partner, you must:
          </Text>
          <View style={termsStyles.bulletList}>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Be at least 18 years of age
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Possess a valid government-issued ID (Aadhar Card, PAN Card)
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Hold a valid driving license for the vehicle category
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Maintain valid vehicle registration and insurance
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Have a compatible smartphone with internet access
            </Text>
          </View>
        </View>

        {/* Section 3: Independent Contractor */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            3. Independent Contractor Relationship
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            You acknowledge that you are an independent contractor and not an employee of QuickRider. You have the freedom to accept or decline delivery requests at your discretion.
          </Text>
        </View>

        {/* Section 4: Payment Terms */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            4. Payment and Earnings
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            Earnings are calculated based on completed deliveries, distance, and time. Payment processing occurs within 1-2 business days. You may cash out up to 2 times per day, with limits resetting at midnight.
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            QuickRider reserves the right to deduct any amounts owed for damages, customer complaints, or policy violations.
          </Text>
        </View>

        {/* Section 5: Conduct and Standards */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            5. Conduct and Professional Standards
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            As a delivery partner, you agree to:
          </Text>
          <View style={termsStyles.bulletList}>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Maintain professional behavior with customers and merchants
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Handle deliveries with care and ensure timely completion
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Follow all traffic laws and safety regulations
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Keep your vehicle clean and in good working condition
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Wear the provided uniform and carry your ID card
            </Text>
          </View>
        </View>

        {/* Section 6: Account Security */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            6. Account Security
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            You are responsible for maintaining the confidentiality of your account credentials. Any activity under your account is your responsibility. Notify us immediately of any unauthorized access.
          </Text>
        </View>

        {/* Section 7: Termination */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            7. Termination
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            Either party may terminate this agreement at any time with or without cause. QuickRider reserves the right to suspend or terminate accounts for policy violations, fraudulent activity, or poor performance.
          </Text>
        </View>

        {/* Section 8: Limitation of Liability */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            8. Limitation of Liability
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            QuickRider shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the platform or delivery services.
          </Text>
        </View>

        {/* Section 9: Changes to Terms */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            9. Changes to Terms
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            We reserve the right to modify these Terms and Conditions at any time. Continued use of the platform after changes constitutes acceptance of the modified terms.
          </Text>
        </View>

        {/* Contact Section */}
        <View style={termsStyles.contactSection}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            Questions?
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            If you have any questions about these Terms and Conditions, please contact us at:
          </Text>
          <Text variant="body" color="#32C96A" style={termsStyles.contactText}>
            support@quickrider.com
          </Text>
          <Text variant="body" color="#32C96A" style={termsStyles.contactText}>
            1800-123-4567
          </Text>
        </View>

        {/* Footer */}
        <View style={termsStyles.footer}>
          <Text variant="caption" color="#6B7280" style={termsStyles.footerText}>
            © 2024 QuickRider. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

