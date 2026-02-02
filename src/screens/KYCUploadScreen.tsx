/**
 * KYC Upload Screen Component
 * Document upload overview screen with status cards
 * 
 * @component
 * @example
 * <KYCUploadScreen />
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Text from '../components/common/Text';
import ArrowRightIcon from '../components/icons/ArrowRightIcon';
import CheckCircleIcon from '../components/icons/CheckCircleIcon';
import CircleInfoIcon from '../components/icons/CircleInfoIcon';
import DocumentAadharIcon from '../components/icons/DocumentAadharIcon';
import DocumentDrivingIcon from '../components/icons/DocumentDrivingIcon';
import DocumentPanIcon from '../components/icons/DocumentPanIcon';
import Header from '../components/layout/Header';
import { Theme } from '../constants/Theme';
import { scale, verticalScale } from '../utils/responsive';

type DocumentType = 'aadhar' | 'pan' | 'drivingLicense';
type DocumentStatus = 'not_started' | 'pending' | 'verified' | 'failed';

interface DocumentState {
  status: DocumentStatus;
  message?: string;
}

interface DocumentConfig {
  type: DocumentType;
  label: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
}

const DOCUMENTS: DocumentConfig[] = [
  { type: 'aadhar', label: 'Aadhar Card', icon: DocumentAadharIcon },
  { type: 'pan', label: 'PAN Card', icon: DocumentPanIcon },
  { type: 'drivingLicense', label: 'Driving License', icon: DocumentDrivingIcon },
];

export default function KYCUploadScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Document status - updates when returning from individual upload screens
  const [documents, setDocuments] = useState<Record<DocumentType, DocumentState>>({
    aadhar: { status: 'not_started' },
    pan: { status: 'not_started' },
    drivingLicense: { status: 'not_started' },
  });

  // Update document status when returning from upload screens
  useEffect(() => {
    if (params.aadharStatus) {
      setDocuments(prev => ({
        ...prev,
        aadhar: { status: params.aadharStatus as DocumentStatus },
      }));
    }
    if (params.panStatus) {
      setDocuments(prev => ({
        ...prev,
        pan: { status: params.panStatus as DocumentStatus },
      }));
    }
    if (params.drivingLicenseStatus) {
      setDocuments(prev => ({
        ...prev,
        drivingLicense: { status: params.drivingLicenseStatus as DocumentStatus },
      }));
    }
  }, [params.aadharStatus, params.panStatus, params.drivingLicenseStatus]);

  const handleBack = () => {
    router.back();
  };

  const handleDocumentPress = (type: DocumentType) => {
    // Navigate to respective document upload screen
    const routes: Record<DocumentType, string> = {
      aadhar: '/aadhar-upload',
      pan: '/pan-upload',
      drivingLicense: '/driving-license-upload',
    };
    
    router.replace(routes[type] as any);
  };

  const handleUploadAgain = (type: DocumentType) => {
    // Reset status and navigate to upload screen
    setDocuments(prev => ({
      ...prev,
      [type]: { status: 'not_started' },
    }));
    handleDocumentPress(type);
  };

  const handleContinue = () => {
    // Check if all documents are verified
    const allVerified = Object.values(documents).every(doc => doc.status === 'verified');
    
    if (!allVerified) {
      return;
    }

    // Navigate to verification screen
    router.push('/verification');
  };

  const handleSkip = () => {
    // Skip KYC and go to verification screen
    router.replace('/verification');
  };

  const isContinueEnabled = Object.values(documents).every(doc => doc.status === 'verified');

  const getStatusColor = (status: DocumentStatus): string => {
    switch (status) {
      case 'verified':
        return 'rgba(50, 201, 106, 0.1)'; // Light green
      case 'failed':
        return 'rgba(251, 44, 54, 0.1)'; // Light red
      case 'pending':
        return '#F3F4F6'; // Light grey
      case 'not_started':
      default:
        return '#FFFFFF'; // White
    }
  };

  const getStatusBorderColor = (status: DocumentStatus): string => {
    switch (status) {
      case 'verified':
        return Theme.colors.primaryMedium;
      case 'failed':
        return '#FB2C36';
      case 'pending':
        return Theme.colors.borderGrey;
      case 'not_started':
      default:
        return Theme.colors.borderGrey;
    }
  };

  const renderDocumentCard = (config: DocumentConfig) => {
    const doc = documents[config.type];
    const IconComponent = config.icon;
    const backgroundColor = getStatusColor(doc.status);
    const borderColor = getStatusBorderColor(doc.status);

    return (
      <TouchableOpacity
        key={config.type}
        style={[
          styles.documentCard,
          { backgroundColor, borderColor },
        ]}
        onPress={() => handleDocumentPress(config.type)}
        activeOpacity={0.7}
      >
        <View style={styles.documentCardContent}>
          {/* Icon */}
          <View style={styles.documentIconContainer}>
            <IconComponent size={scale(42)} color={Theme.colors.textLight} />
          </View>

          {/* Info */}
          <View style={styles.documentInfo}>
            <Text style={styles.documentLabel}>{config.label}</Text>
            <Text style={styles.requiredText}>* Required</Text>
          </View>

          {/* Status Indicator */}
          <View style={styles.statusContainer}>
            {doc.status === 'verified' && (
              <CheckCircleIcon size={scale(24)} color={Theme.colors.primaryMedium} />
            )}
            {doc.status === 'pending' && (
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingText}>Pending</Text>
              </View>
            )}
            {doc.status === 'failed' && (
              <View style={styles.failedBadge}>
                <Text style={styles.failedText}>Failed</Text>
              </View>
            )}
            {doc.status === 'not_started' && (
              <View style={styles.startBadge}>
                <Text style={styles.startText}>Start</Text>
              </View>
            )}
          </View>
        </View>

        {/* Failed Message and Upload Again Button */}
        {doc.status === 'failed' && (
          <View style={styles.failedSection}>
            {doc.message && (
              <Text style={styles.failedMessage}>{doc.message}</Text>
            )}
            <TouchableOpacity
              style={styles.uploadAgainButton}
              onPress={() => handleUploadAgain(config.type)}
              activeOpacity={0.7}
            >
              <Text style={styles.uploadAgainText}>Upload Again</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.mainContainer}>
        <Header
          title="KYC Documents"
          subtitle="Upload your documents to verify identity"
          onBack={handleBack}
        />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Document Cards */}
            {DOCUMENTS.map(doc => renderDocumentCard(doc))}

            {/* Info Box */}
            <View style={styles.infoBox}>
              <CircleInfoIcon size={scale(20)} color="#155DFC" />
              <Text style={styles.infoText}>
                Your documents are encrypted and stored securely. Verification typically takes 24-48 hours.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Section */}
        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={[
              styles.continueButton,
              !isContinueEnabled && styles.continueButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!isContinueEnabled}
            activeOpacity={0.7}
          >
            <Text
              variant="loginButton"
              color={!isContinueEnabled ? Theme.colors.textLight : Theme.colors.white}
              style={styles.continueButtonText}
            >
              Continue
            </Text>
            <ArrowRightIcon
              size={scale(14)}
              color={!isContinueEnabled ? Theme.colors.textLight : Theme.colors.white}
            />
          </TouchableOpacity>

          {/* Skip Button */}
          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleSkip}
            activeOpacity={0.7}
          >
            <Text style={styles.skipButtonText}>
              Skip for now
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.backgroundLight,
  },
  mainContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: verticalScale(21),
    paddingBottom: verticalScale(21),
  },
  content: {
    width: '100%',
    gap: scale(16),
  },
  documentCard: {
    width: '100%',
    backgroundColor: Theme.colors.white,
    borderWidth: 2,
    borderColor: Theme.colors.borderGrey,
    borderRadius: 12,
    padding: 16,
    gap: scale(12),
  },
  documentCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  documentIconContainer: {
    width: scale(42),
    height: scale(42),
    justifyContent: 'center',
    alignItems: 'center',
  },
  documentInfo: {
    flex: 1,
    gap: scale(4),
  },
  documentLabel: {
    fontSize: scale(14),
    lineHeight: scale(21),
    color: Theme.colors.textDark,
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '700',
  },
  requiredText: {
    fontSize: scale(12),
    lineHeight: scale(14),
    color: '#FB2C36',
    fontFamily: Theme.typography.body.fontFamily,
  },
  statusContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  pendingBadge: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(4),
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
  },
  pendingText: {
    fontSize: scale(12),
    color: '#6B7280',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '600',
  },
  failedBadge: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(4),
    backgroundColor: 'rgba(251, 44, 54, 0.1)',
    borderRadius: 12,
  },
  failedText: {
    fontSize: scale(12),
    color: '#FB2C36',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '600',
  },
  startBadge: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(4),
    backgroundColor: Theme.colors.primaryMedium,
    borderRadius: 12,
  },
  startText: {
    fontSize: scale(12),
    color: Theme.colors.white,
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '600',
  },
  failedSection: {
    width: '100%',
    gap: scale(8),
    paddingTop: scale(8),
    borderTopWidth: 1,
    borderTopColor: Theme.colors.borderGrey,
  },
  failedMessage: {
    fontSize: scale(12),
    lineHeight: scale(18),
    color: '#FB2C36',
    fontFamily: Theme.typography.body.fontFamily,
  },
  uploadAgainButton: {
    width: '100%',
    height: scale(36),
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: '#FB2C36',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadAgainText: {
    fontSize: scale(14),
    lineHeight: scale(21),
    color: '#FB2C36',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '600',
  },
  infoBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scale(12),
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    borderRadius: 8,
  },
  infoText: {
    flex: 1,
    fontSize: scale(12),
    lineHeight: scale(18),
    color: '#1447E6',
    fontFamily: Theme.typography.body.fontFamily,
  },
  bottomSection: {
    backgroundColor: Theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.gray100,
    paddingHorizontal: 16,
    paddingTop: verticalScale(22),
    paddingBottom: verticalScale(21),
    gap: scale(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 8,
  },
  continueButton: {
    height: scale(44),
    backgroundColor: Theme.colors.primaryMedium,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: scale(8),
    ...Theme.shadows.buttonPrimary,
  },
  continueButtonDisabled: {
    backgroundColor: Theme.colors.gray200,
    opacity: 0.5,
  },
  continueButtonText: {
    fontSize: scale(15.75),
    lineHeight: scale(24.5),
    fontWeight: '700',
    textAlign: 'center',
  },
  skipButton: {
    height: scale(28),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  skipButtonText: {
    fontSize: 12,
    lineHeight: 18,
    color: Theme.colors.textLight,
    fontFamily: Theme.typography.body.fontFamily,
    opacity: 0.7,
  },
});
