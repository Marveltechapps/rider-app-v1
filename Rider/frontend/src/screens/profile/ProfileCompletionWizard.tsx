/**
 * Profile Completion Wizard
 * Guides riders through completing their profile in steps
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, typography, borderRadius } from '../../theme';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { DocumentUpload } from '../../components/DocumentUpload';
import { Icon } from '../../components/Icon';
import { makeAccessibleButton, makeAccessibleInput } from '../../theme/accessibility';
import { riderService, type RiderProfile } from '../../services/riderService';

interface ProfileCompletionWizardProps {
  token: string;
  riderId: string;
  profile: RiderProfile;
  onComplete: () => void;
  onSkip?: () => void;
  onUpdate: (updatedProfile: RiderProfile) => void;
}

type WizardStep = 'basic' | 'documents' | 'bank' | 'preferences';

interface StepConfig {
  id: WizardStep;
  title: string;
  description: string;
  icon: string;
}

const wizardSteps: StepConfig[] = [
  {
    id: 'basic',
    title: 'Basic Information',
    description: 'Tell us about yourself and your vehicle',
    icon: 'user',
  },
  {
    id: 'documents',
    title: 'Documents',
    description: 'Upload your driving license, RC, and Aadhar',
    icon: 'shield',
  },
  {
    id: 'bank',
    title: 'Bank Details',
    description: 'Add your bank account for payouts',
    icon: 'wallet',
  },
  {
    id: 'preferences',
    title: 'Preferences',
    description: 'Set your app preferences',
    icon: 'star',
  },
];

export const ProfileCompletionWizard: React.FC<ProfileCompletionWizardProps> = ({
  token,
  riderId,
  profile,
  onComplete,
  onSkip,
  onUpdate,
}) => {
  const { colors } = useTheme();
  const [currentStep, setCurrentStep] = useState<WizardStep>('basic');
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState(profile.name || '');
  const [email, setEmail] = useState(profile.email || '');
  const [vehicleRegistration, setVehicleRegistration] = useState(
    profile.vehicle?.registrationNumber || ''
  );
  const [vehicleModel, setVehicleModel] = useState(profile.vehicle?.model || '');
  const [accountHolderName, setAccountHolderName] = useState(profile.bankDetails?.accountHolderName || '');
  const [accountNumber, setAccountNumber] = useState(profile.bankDetails?.accountNumber || '');
  const [ifscCode, setIfscCode] = useState(profile.bankDetails?.ifscCode || '');

  const currentStepIndex = wizardSteps.findIndex((s) => s.id === currentStep);
  const isLastStep = currentStepIndex === wizardSteps.length - 1;
  const isFirstStep = currentStepIndex === 0;

  const calculateProgress = () => {
    return ((currentStepIndex + 1) / wizardSteps.length) * 100;
  };

  const handleNext = async () => {
    if (isLastStep) {
      await handleComplete();
    } else {
      const nextStep = wizardSteps[currentStepIndex + 1];
      setCurrentStep(nextStep.id);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      const prevStep = wizardSteps[currentStepIndex - 1];
      setCurrentStep(prevStep.id);
    }
  };

  const handleSaveStep = async () => {
    setSaving(true);
    try {
      const updateData: any = {
        name,
        email: email || undefined,
        vehicle: {
          registrationNumber: vehicleRegistration || undefined,
          model: vehicleModel || undefined,
        },
      };

      // Only update bank details if we're on the bank step or later
      if (currentStep === 'bank' || currentStep === 'preferences') {
        updateData.bankDetails = {
          accountHolderName: accountHolderName || undefined,
          accountNumber: accountNumber || undefined,
          ifscCode: ifscCode || undefined,
        };
      }

      const updated = await riderService.updateProfile(token, riderId, updateData);
      onUpdate(updated);
    } catch (error) {
      console.error('Failed to save profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async () => {
    await handleSaveStep();
    onComplete();
  };

  const handleDocumentUpload = async (
    documentType: 'drivingLicense' | 'vehicleRC' | 'aadhar',
    uri: string
  ) => {
    try {
      const updated = await riderService.uploadDocument(token, riderId, documentType, uri);
      onUpdate(updated);
    } catch (error) {
      console.error('Failed to upload document:', error);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'basic':
        return (
          <View style={styles.stepContent}>
            <Text style={[styles.stepDescription, { color: colors.text.secondary }]} allowFontScaling={true}>
              Complete your basic information to get started
            </Text>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                Full Name *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background.secondary,
                    borderColor: colors.border.light,
                    color: colors.text.primary,
                  },
                ]}
                value={name}
                onChangeText={setName}
                placeholder="Enter your full name"
                placeholderTextColor={colors.text.tertiary}
                {...makeAccessibleInput('Full name', 'Enter your full name as it appears on your ID', true)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                Email
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background.secondary,
                    borderColor: colors.border.light,
                    color: colors.text.primary,
                  },
                ]}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor={colors.text.tertiary}
                keyboardType="email-address"
                autoCapitalize="none"
                {...makeAccessibleInput('Email address', 'Enter your email for notifications and updates')}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                Vehicle Registration Number
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background.secondary,
                    borderColor: colors.border.light,
                    color: colors.text.primary,
                  },
                ]}
                value={vehicleRegistration}
                onChangeText={setVehicleRegistration}
                placeholder="Enter registration number"
                placeholderTextColor={colors.text.tertiary}
                autoCapitalize="characters"
                {...makeAccessibleInput('Vehicle registration number', 'Enter your vehicle registration number')}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                Vehicle Model
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background.secondary,
                    borderColor: colors.border.light,
                    color: colors.text.primary,
                  },
                ]}
                value={vehicleModel}
                onChangeText={setVehicleModel}
                placeholder="Enter vehicle model"
                placeholderTextColor={colors.text.tertiary}
                {...makeAccessibleInput('Vehicle model', 'Enter your vehicle model and make')}
              />
            </View>
          </View>
        );

      case 'documents':
        return (
          <View style={styles.stepContent}>
            <Text style={[styles.stepDescription, { color: colors.text.secondary }]} allowFontScaling={true}>
              Upload required documents for verification
            </Text>

            <DocumentUpload
              label="Driving License"
              documentType="drivingLicense"
              currentUrl={profile.documents?.drivingLicense?.documentUrl}
              onUpload={(uri) => handleDocumentUpload('drivingLicense', uri)}
            />

            <DocumentUpload
              label="Vehicle Registration (RC)"
              documentType="vehicleRC"
              currentUrl={profile.documents?.vehicleRC?.documentUrl}
              onUpload={(uri) => handleDocumentUpload('vehicleRC', uri)}
            />

            <DocumentUpload
              label="Aadhar Card"
              documentType="aadhar"
              currentUrl={profile.documents?.aadhar?.documentUrl}
              onUpload={(uri) => handleDocumentUpload('aadhar', uri)}
            />
          </View>
        );

      case 'bank':
        return (
          <View style={styles.stepContent}>
            <Text style={[styles.stepDescription, { color: colors.text.secondary }]} allowFontScaling={true}>
              Add your bank account details to receive payouts
            </Text>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                Account Holder Name *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background.secondary,
                    borderColor: colors.border.light,
                    color: colors.text.primary,
                  },
                ]}
                value={accountHolderName}
                onChangeText={setAccountHolderName}
                placeholder="Enter account holder name"
                placeholderTextColor={colors.text.tertiary}
                {...makeAccessibleInput('Account holder name', 'Enter the name as it appears on your bank account', true)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                Account Number *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background.secondary,
                    borderColor: colors.border.light,
                    color: colors.text.primary,
                  },
                ]}
                value={accountNumber}
                onChangeText={setAccountNumber}
                placeholder="Enter account number"
                placeholderTextColor={colors.text.tertiary}
                keyboardType="numeric"
                {...makeAccessibleInput('Account number', 'Enter your bank account number', true)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>
                IFSC Code *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background.secondary,
                    borderColor: colors.border.light,
                    color: colors.text.primary,
                  },
                ]}
                value={ifscCode}
                onChangeText={setIfscCode}
                placeholder="Enter IFSC code"
                placeholderTextColor={colors.text.tertiary}
                autoCapitalize="characters"
                {...makeAccessibleInput('IFSC code', 'Enter your bank IFSC code', true)}
              />
            </View>
          </View>
        );

      case 'preferences':
        return (
          <View style={styles.stepContent}>
            <Text style={[styles.stepDescription, { color: colors.text.secondary }]} allowFontScaling={true}>
              Customize your app experience
            </Text>

            <Card style={styles.preferenceCard}>
              <Text style={[styles.preferenceTitle, { color: colors.text.primary }]} allowFontScaling={true}>
                Theme
              </Text>
              <Text style={[styles.preferenceDescription, { color: colors.text.secondary }]} allowFontScaling={true}>
                Choose your preferred theme
              </Text>
              {/* Theme selection is handled in ProfileScreen */}
            </Card>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        {onSkip && (
          <Pressable
            onPress={onSkip}
            style={styles.skipButton}
            {...makeAccessibleButton('Skip wizard', 'Skip the profile completion wizard')}
          >
            <Text style={[styles.skipText, { color: colors.text.secondary }]} allowFontScaling={true}>
              Skip
            </Text>
          </Pressable>
        )}
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: colors.text.primary }]} allowFontScaling={true}>
            Complete Your Profile
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.text.secondary }]} allowFontScaling={true}>
            Step {currentStepIndex + 1} of {wizardSteps.length}
          </Text>
        </View>
        <View style={{ width: 50 }} />
      </View>

      {/* Progress bar */}
      <View style={[styles.progressContainer, { backgroundColor: colors.background.primary }]}>
        <View style={[styles.progressBar, { backgroundColor: colors.background.secondary }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${calculateProgress()}%`,
                backgroundColor: colors.primary[600],
              },
            ]}
          />
        </View>
        <Text style={[styles.progressText, { color: colors.text.secondary }]} allowFontScaling={true}>
          {Math.round(calculateProgress())}% Complete
        </Text>
      </View>

      {/* Step indicator */}
      <View style={[styles.stepIndicator, { backgroundColor: colors.background.primary }]}>
        {wizardSteps.map((step, index) => (
          <View key={step.id} style={styles.stepItem}>
            <View
              style={[
                styles.stepDot,
                {
                  backgroundColor:
                    index <= currentStepIndex ? colors.primary[600] : colors.border.light,
                },
              ]}
            >
              {index < currentStepIndex && (
                <Icon name="check" size="sm" color={colors.text.inverse} />
              )}
            </View>
            {index < wizardSteps.length - 1 && (
              <View
                style={[
                  styles.stepLine,
                  {
                    backgroundColor:
                      index < currentStepIndex ? colors.primary[600] : colors.border.light,
                  },
                ]}
              />
            )}
          </View>
        ))}
      </View>

      {/* Step content */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Card style={styles.stepCard}>
          <View style={styles.stepHeader}>
            <View style={[styles.stepIconContainer, { backgroundColor: colors.primary[100] }]}>
              <Icon
                name={wizardSteps[currentStepIndex].icon as any}
                size="lg"
                color={colors.primary[600]}
              />
            </View>
            <View style={styles.stepHeaderText}>
              <Text style={[styles.stepTitle, { color: colors.text.primary }]} allowFontScaling={true}>
                {wizardSteps[currentStepIndex].title}
              </Text>
              <Text style={[styles.stepSubtitle, { color: colors.text.secondary }]} allowFontScaling={true}>
                {wizardSteps[currentStepIndex].description}
              </Text>
            </View>
          </View>

          {renderStepContent()}
        </Card>
      </ScrollView>

      {/* Navigation buttons */}
      <View style={[styles.buttons, { backgroundColor: colors.background.primary, borderTopColor: colors.border.light }]}>
        {!isFirstStep && (
          <Button
            title="Previous"
            onPress={handlePrevious}
            variant="outline"
            style={styles.button}
            accessibilityLabel="Go to previous step"
          />
        )}
        <Button
          title={isLastStep ? 'Complete' : 'Next'}
          onPress={handleNext}
          variant="primary"
          style={[styles.button, isFirstStep && styles.buttonFull]}
          loading={saving}
          accessibilityLabel={isLastStep ? 'Complete profile setup' : 'Go to next step'}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
  },
  skipButton: {
    padding: spacing.sm,
  },
  skipText: {
    ...typography.body,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...typography.h4,
  },
  headerSubtitle: {
    ...typography.bodySmall,
    marginTop: spacing.xs / 2,
  },
  progressContainer: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  progressBar: {
    height: 8,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  progressFill: {
    height: '100%',
  },
  progressText: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  stepItem: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepLine: {
    width: 40,
    height: 2,
    marginHorizontal: spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  stepCard: {
    marginBottom: spacing.md,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  stepIconContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  stepHeaderText: {
    flex: 1,
  },
  stepTitle: {
    ...typography.h4,
    marginBottom: spacing.xs / 2,
  },
  stepSubtitle: {
    ...typography.bodySmall,
  },
  stepContent: {
    gap: spacing.md,
  },
  stepDescription: {
    ...typography.body,
    marginBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    ...typography.body,
    marginBottom: spacing.xs,
  },
  input: {
    ...typography.body,
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
  },
  preferenceCard: {
    marginTop: spacing.md,
  },
  preferenceTitle: {
    ...typography.h5,
    marginBottom: spacing.xs,
  },
  preferenceDescription: {
    ...typography.bodySmall,
  },
  buttons: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.md,
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
  },
  buttonFull: {
    flex: 1,
  },
});

