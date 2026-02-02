/**
 * My Documents Screen Component
 * Shows all rider documents with status overview
 * Matches Figma design exactly
 */

import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DocumentCard from '../components/DocumentCard';
import Text from '../components/common/Text';
import Header from '../components/layout/Header';
import { useUser } from '../contexts';
import documentsStyles from '../styles/documentsStyles';
import { DOCUMENTS, getDocumentCounts, RiderDocument } from '../types/documents';
import { scale, verticalScale } from '../utils/responsive';

export default function MyDocumentsScreen() {
  const router = useRouter();
  const { userData } = useUser();

  // Get documents with status based on login flow uploads
  const documents = useMemo(() => {
    const docs: RiderDocument[] = DOCUMENTS.map((doc) => {
      // Check if document was uploaded in login flow
      const docName = doc.name.toLowerCase();
      
      if (docName.includes('aadhar')) {
        // Check if Aadhar was uploaded
        return { ...doc, status: userData.aadharUri ? 'verified' as const : doc.status };
      }
      if (docName.includes('pan')) {
        return { ...doc, status: userData.panUri ? 'verified' as const : doc.status };
      }
      if (docName.includes('driving license') || docName.includes('license')) {
        return { ...doc, status: userData.drivingLicenseUri ? 'verified' as const : doc.status };
      }
      // Vehicle RC and Insurance remain as pending/expired - can be uploaded here
      return doc;
    });
    return docs;
  }, [userData]);

  // Calculate document counts
  const counts = useMemo(() => getDocumentCounts(documents), [documents]);
  const totalDocs = documents.length;
  const completionPercentage = (counts.verified / totalDocs) * 100;

  const handleDocumentPress = useCallback((documentId: string, status: string, documentName: string) => {
    const docName = documentName.toLowerCase();
    
    // For Vehicle RC and Insurance, navigate to upload screen
    if (docName.includes('vehicle rc') || (docName.includes('vehicle') && docName.includes('rc'))) {
      router.push('/vehicle-rc-upload' as any);
      return;
    }
    if (docName.includes('insurance')) {
      router.push('/vehicle-insurance-upload' as any);
      return;
    }
    
    // For already uploaded documents (Aadhar, PAN, DL) from login flow, show document view
    if (status === 'verified' && (docName.includes('aadhar') || docName.includes('pan') || docName.includes('driving license') || docName.includes('license'))) {
      // Get document data from userData
      let documentUri: string | null = null;
      let documentNumber: string | null = null;
      let uploadRoute: string = '';
      
      if (docName.includes('aadhar')) {
        documentUri = userData.aadharUri;
        documentNumber = userData.aadharNumber;
        uploadRoute = '/aadhar-upload';
      } else if (docName.includes('pan')) {
        documentUri = userData.panUri;
        documentNumber = userData.panNumber;
        uploadRoute = '/pan-upload';
      } else if (docName.includes('driving license') || docName.includes('license')) {
        documentUri = userData.drivingLicenseUri;
        documentNumber = userData.drivingLicenseNumber;
        uploadRoute = '/driving-license-upload';
      }
      
      // Navigate to document view screen with document info
      router.push({
        pathname: '/document-view',
        params: {
          documentName: documentName,
          documentId: documentId,
          documentUri: documentUri || '',
          documentNumber: documentNumber || '',
          uploadRoute: uploadRoute,
        },
      } as any);
      return;
    }
    
    // For other cases, show status detail
    router.push(`/document-status?status=${status}&documentId=${documentId}` as any);
  }, [router, userData]);

  return (
    <SafeAreaView style={documentsStyles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <Header
        title="My Documents"
        subtitle="Manage your verification documents"
        onBack={() => router.back()}
      />
      <ScrollView
        style={documentsStyles.scrollView}
        contentContainerStyle={documentsStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Document Status Card */}
        <View style={[documentsStyles.statusCard, { marginHorizontal: scale(16), marginTop: verticalScale(20) }]}>
          {/* Status Counts */}
          <View style={documentsStyles.statusCounts}>
            <View style={documentsStyles.statusCountItem}>
              <Text variant="body" style={documentsStyles.statusCountText}>
                {counts.verified} Verified
              </Text>
            </View>
            <View style={documentsStyles.statusCountItem}>
              <Text variant="body" style={documentsStyles.statusCountText}>
                {counts.pending} Pending
              </Text>
            </View>
            <View style={documentsStyles.statusCountItem}>
              <Text variant="body" style={documentsStyles.statusCountText}>
                {counts.expired} Expired
              </Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={documentsStyles.progressBarContainer}>
            <View 
              style={[
                documentsStyles.progressBarFill, 
                { width: `${completionPercentage}%` }
              ]} 
            />
          </View>
        </View>

        {/* Documents List */}
        <View style={documentsStyles.documentsSection}>
          {documents.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              onPress={() => handleDocumentPress(doc.id, doc.status, doc.name)}
              showStatus
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

