/**
 * Privacy Policy Screen Component
 * Displays QuickRider privacy policy
 * Matches Figma design exactly
 */

import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Text from '../components/common/Text';
import Header from '../components/layout/Header';
import termsStyles from '../styles/termsStyles';

export default function PrivacyPolicyScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={termsStyles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <Header
        title="Privacy Policy"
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
            At QuickRider, we are committed to protecting your privacy and personal information. This Privacy Policy explains how we collect, use, and safeguard your data.
          </Text>
        </View>

        {/* Section 1: Information We Collect */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            1. Information We Collect
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            We collect the following types of information:
          </Text>
          <View style={termsStyles.bulletList}>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Personal details: Name, phone number, email address
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Identity documents: Aadhar Card, PAN Card, Driving License
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Vehicle information: RC, Insurance details
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Location data: Real-time GPS location during deliveries
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Payment information: Bank account or UPI details
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Usage data: App activity, delivery history, earnings
            </Text>
          </View>
        </View>

        {/* Section 2: How We Use Your Information */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            2. How We Use Your Information
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            Your information is used to:
          </Text>
          <View style={termsStyles.bulletList}>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Verify your identity and eligibility
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Assign and track delivery orders
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Process payments and earnings
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Provide customer support
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Improve our services and user experience
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Comply with legal and regulatory requirements
            </Text>
          </View>
        </View>

        {/* Section 3: Data Security */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            3. Data Security
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            We implement industry-standard security measures to protect your personal information. Your payment details are encrypted, and sensitive documents are stored securely. However, no method of transmission over the internet is 100% secure.
          </Text>
        </View>

        {/* Section 4: Location Data */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            4. Location Data Usage
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            We collect your real-time location only when you are online and accepting deliveries. This data is used for order assignment, navigation, and customer tracking. You can disable location access, but this will prevent you from receiving delivery requests.
          </Text>
        </View>

        {/* Section 5: Data Sharing */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            5. Information Sharing
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            We do not sell your personal information. We may share limited data with:
          </Text>
          <View style={termsStyles.bulletList}>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Customers (name and contact for delivery coordination)
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Merchants (for order fulfillment)
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Payment processors (for transactions)
            </Text>
            <Text variant="body" color="#364153" style={termsStyles.bulletPoint}>
              • Legal authorities (when required by law)
            </Text>
          </View>
        </View>

        {/* Section 6: Your Rights */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            6. Your Rights
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            You have the right to access, update, or delete your personal information. You may also opt out of certain data collection practices. Contact us to exercise these rights.
          </Text>
        </View>

        {/* Section 7: Data Retention */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            7. Data Retention
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            We retain your information for as long as your account is active or as needed to provide services. After account termination, we may retain certain data for legal compliance and fraud prevention.
          </Text>
        </View>

        {/* Section 8: Changes to Policy */}
        <View style={termsStyles.section}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            8. Changes to This Policy
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            We may update this Privacy Policy from time to time. We will notify you of significant changes through the app or via email.
          </Text>
        </View>

        {/* Contact Section */}
        <View style={termsStyles.contactSection}>
          <Text variant="h3" color="#101828" style={termsStyles.sectionTitle}>
            Contact Us
          </Text>
          <Text variant="body" color="#364153" style={termsStyles.paragraph}>
            For privacy-related questions or concerns, contact us at:
          </Text>
          <Text variant="body" color="#32C96A" style={termsStyles.contactText}>
            privacy@quickrider.com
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

