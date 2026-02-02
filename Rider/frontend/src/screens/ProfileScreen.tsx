import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { DocumentUpload } from "../components/DocumentUpload";
import { spacing, typography, borderRadius } from "../theme";
import { useTheme } from "../theme/ThemeContext";
import { riderService, type RiderProfile } from "../services/riderService";
import { ProfileCompletionWizard } from "./profile/ProfileCompletionWizard";
import { makeAccessibleButton, makeAccessibleInput } from "../theme/accessibility";

interface ProfileScreenProps {
  token: string;
  riderId: string;
  onBack: () => void;
  onViewPaymentMethods?: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  token,
  riderId,
  onBack,
  onViewPaymentMethods,
}) => {
  const { colors, theme, themePreference, setTheme } = useTheme();
  const [profile, setProfile] = useState<RiderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showWizard, setShowWizard] = useState(false);

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [vehicleRegistration, setVehicleRegistration] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const profileData = await riderService.getProfile(token, riderId);
      setProfile(profileData);
      setName(profileData.name);
      setEmail(profileData.email || "");
      setVehicleRegistration(profileData.vehicle?.registrationNumber || "");
      setVehicleModel(profileData.vehicle?.model || "");
      setAccountNumber(profileData.bankDetails?.accountNumber || "");
      setIfscCode(profileData.bankDetails?.ifscCode || "");
      setAccountHolderName(profileData.bankDetails?.accountHolderName || "");
    } catch (error) {
      Alert.alert("Error", "Failed to load profile");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!profile) return;

    setSaving(true);
    try {
      const updated = await riderService.updateProfile(token, riderId, {
        name,
        email: email || undefined,
        vehicle: {
          registrationNumber: vehicleRegistration || undefined,
          model: vehicleModel || undefined,
        },
      bankDetails: {
        accountNumber: accountNumber || undefined,
        ifscCode: ifscCode || undefined,
        accountHolderName: accountHolderName || undefined,
      },
      });

      setProfile(updated);
      setEditing(false);
      Alert.alert("Success", "Profile updated successfully");
    } catch (error) {
      Alert.alert("Error", "Failed to update profile");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDocumentUpload = async (documentType: "drivingLicense" | "vehicleRC" | "aadhar", uri: string) => {
    try {
      // In a real app, you'd upload the image to a storage service first
      // For now, we'll just call the API with the URI
      const updated = await riderService.uploadDocument(token, riderId, documentType, uri);
      setProfile(updated);
      Alert.alert("Success", "Document uploaded successfully");
    } catch (error) {
      Alert.alert("Error", "Failed to upload document");
      console.error(error);
    }
  };

  const getProfileCompletion = () => {
    if (!profile) return 0;
    let completed = 0;
    const total = 8;

    if (profile.name) completed++;
    if (profile.email) completed++;
    if (profile.vehicle?.registrationNumber) completed++;
    if (profile.vehicle?.model) completed++;
    if (profile.documents?.drivingLicense?.documentUrl) completed++;
    if (profile.documents?.vehicleRC?.documentUrl) completed++;
    if (profile.documents?.aadhar?.documentUrl) completed++;
    if (profile.bankDetails?.accountNumber) completed++;

    return Math.round((completed / total) * 100);
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.centerContainer}>
          <Text style={[styles.errorText, { color: colors.error[600] }]}>Failed to load profile</Text>
          <Button title="Go Back" onPress={onBack} style={{ marginTop: spacing.md }} />
        </View>
      </SafeAreaView>
    );
  }

  const completion = getProfileCompletion();

  // Show wizard if profile is incomplete
  if (showWizard && profile) {
    return (
      <ProfileCompletionWizard
        token={token}
        riderId={riderId}
        profile={profile}
        onComplete={() => {
          setShowWizard(false);
          loadProfile(); // Reload profile to show updated completion
        }}
        onSkip={() => {
          setShowWizard(false);
        }}
        onUpdate={(updatedProfile) => {
          setProfile(updatedProfile);
        }}
      />
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Text style={[styles.backButtonText, { color: colors.primary[600] }]} allowFontScaling={true}>← Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]} allowFontScaling={true}>Profile</Text>
        <Pressable
          onPress={() => (editing ? setEditing(false) : setEditing(true))}
          style={styles.editButton}
          {...makeAccessibleButton(editing ? "Cancel editing" : "Edit profile", editing ? "Cancel editing mode" : "Enter editing mode to update your profile")}
        >
          <Text style={[styles.editButtonText, { color: colors.primary[600] }]} allowFontScaling={true}>{editing ? "Cancel" : "Edit"}</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.scrollView}>
                <Card style={styles.completionCard}>
                  <Text style={[styles.completionLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Profile Completion</Text>
                  <View style={[styles.completionBar, { backgroundColor: colors.background.secondary }]}>
                    <View
                      style={[
                        styles.completionFill,
                        { width: `${completion}%`, backgroundColor: completion === 100 ? colors.success[600] : colors.primary[600] },
                      ]}
                    />
                  </View>
                  <Text style={[styles.completionText, { color: colors.text.primary }]} allowFontScaling={true}>{completion}% Complete</Text>
                  {completion < 100 && (
                    <Button
                      title="Complete Profile"
                      onPress={() => setShowWizard(true)}
                      variant="primary"
                      style={{ marginTop: spacing.md }}
                      accessibilityLabel="Complete your profile"
                      accessibilityHint="Open the profile completion wizard to fill in missing information"
                    />
                  )}
                </Card>

        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]} allowFontScaling={true}>Personal Information</Text>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>Name</Text>
            {editing ? (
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
                placeholder="Enter your name"
                placeholderTextColor={colors.text.tertiary}
              />
            ) : (
              <Text style={[styles.inputValue, { color: colors.text.primary }]} allowFontScaling={true}>{profile.name}</Text>
            )}
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>Phone Number</Text>
            <Text style={[styles.inputValue, { color: colors.text.primary }]} allowFontScaling={true}>{profile.phoneNumber}</Text>
            <Text style={[styles.inputHint, { color: colors.text.tertiary }]} allowFontScaling={true}>Phone number cannot be changed</Text>
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text.primary }]}>Email</Text>
            {editing ? (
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
              />
            ) : (
              <Text style={[styles.inputValue, { color: colors.text.primary }]}>{profile.email || "Not provided"}</Text>
            )}
          </View>
        </Card>

        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Vehicle Information</Text>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text.primary }]}>Vehicle Type</Text>
            <Text style={[styles.inputValue, { color: colors.text.primary }]}>
              {profile.vehicle.type.charAt(0).toUpperCase() + profile.vehicle.type.slice(1)}
            </Text>
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text.primary }]}>Registration Number</Text>
            {editing ? (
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
              />
            ) : (
              <Text style={[styles.inputValue, { color: colors.text.primary }]}>
                {profile.vehicle?.registrationNumber || "Not provided"}
              </Text>
            )}
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text.primary }]}>Model</Text>
            {editing ? (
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
              />
            ) : (
              <Text style={[styles.inputValue, { color: colors.text.primary }]}>{profile.vehicle?.model || "Not provided"}</Text>
            )}
          </View>
        </Card>

        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Documents</Text>
          <DocumentUpload
            label="Driving License"
            documentType="drivingLicense"
            currentUrl={profile.documents?.drivingLicense?.documentUrl}
            onUpload={(uri) => handleDocumentUpload("drivingLicense", uri)}
          />
          <DocumentUpload
            label="Vehicle Registration (RC)"
            documentType="vehicleRC"
            currentUrl={profile.documents?.vehicleRC?.documentUrl}
            onUpload={(uri) => handleDocumentUpload("vehicleRC", uri)}
          />
          <DocumentUpload
            label="Aadhar Card"
            documentType="aadhar"
            currentUrl={profile.documents?.aadhar?.documentUrl}
            onUpload={(uri) => handleDocumentUpload("aadhar", uri)}
          />
        </Card>

        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]} allowFontScaling={true}>Payment Methods</Text>
            {onViewPaymentMethods && (
              <Button
                title="Manage"
                onPress={onViewPaymentMethods}
                variant="outline"
                size="sm"
                accessibilityLabel="Manage payment methods"
                accessibilityHint="Double tap to manage your payment methods for payouts"
              />
            )}
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>Account Holder Name</Text>
            {editing ? (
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
                        {...makeAccessibleInput('Account holder name', 'Enter the name as it appears on your bank account')}
                      />
                    ) : (
                      <Text style={[styles.inputValue, { color: colors.text.primary }]} allowFontScaling={true}>
                        {profile.bankDetails?.accountHolderName || "Not provided"}
                      </Text>
                    )}
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>Account Number</Text>
                    {editing ? (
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
                        {...makeAccessibleInput('Account number', 'Enter your bank account number')}
                      />
                    ) : (
                      <Text style={[styles.inputValue, { color: colors.text.primary }]} allowFontScaling={true}>
                        {profile.bankDetails?.accountNumber
                          ? `****${profile.bankDetails.accountNumber.slice(-4)}`
                          : "Not provided"}
                      </Text>
                    )}
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>IFSC Code</Text>
                    {editing ? (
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
                        {...makeAccessibleInput('IFSC code', 'Enter your bank IFSC code')}
                      />
                    ) : (
                      <Text style={[styles.inputValue, { color: colors.text.primary }]} allowFontScaling={true}>
                        {profile.bankDetails?.ifscCode || "Not provided"}
                      </Text>
                    )}
                  </View>
                </Card>

        <Card style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]} allowFontScaling={true}>Appearance</Text>
                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: colors.text.primary }]} allowFontScaling={true}>Theme</Text>
            <View style={styles.themeOptions}>
              <Pressable
                style={[
                  styles.themeOption,
                  {
                    borderColor: themePreference === 'light' ? colors.primary[600] : colors.border.light,
                    backgroundColor: themePreference === 'light' ? colors.primary[100] : 'transparent',
                  },
                ]}
                onPress={() => setTheme('light')}
              >
                <Text style={[styles.themeOptionText, { color: themePreference === 'light' ? colors.primary[600] : colors.text.secondary }]}>
                  ☀️ Light
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.themeOption,
                  {
                    borderColor: themePreference === 'dark' ? colors.primary[600] : colors.border.light,
                    backgroundColor: themePreference === 'dark' ? colors.primary[100] : 'transparent',
                  },
                ]}
                onPress={() => setTheme('dark')}
              >
                <Text style={[styles.themeOptionText, { color: themePreference === 'dark' ? colors.primary[600] : colors.text.secondary }]}>
                  🌙 Dark
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.themeOption,
                  {
                    borderColor: themePreference === 'auto' ? colors.primary[600] : colors.border.light,
                    backgroundColor: themePreference === 'auto' ? colors.primary[100] : 'transparent',
                  },
                ]}
                onPress={() => setTheme('auto')}
              >
                <Text style={[styles.themeOptionText, { color: themePreference === 'auto' ? colors.primary[600] : colors.text.secondary }]}>
                  🔄 Auto
                </Text>
              </Pressable>
            </View>
            <Text style={[styles.inputHint, { color: colors.text.tertiary }]}>
              Current theme: {theme === 'dark' ? 'Dark' : 'Light'}
              {themePreference === 'auto' && ' (System)'}
            </Text>
          </View>
        </Card>

        {editing && (
          <View style={styles.saveButtonContainer}>
            <Button
              title="Save Changes"
              onPress={handleSave}
              loading={saving}
              fullWidth
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    ...typography.body,
    marginTop: spacing.md,
  },
  errorText: {
    ...typography.body,
    textAlign: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 4,
  },
  backButtonText: {
    ...typography.bodyBold,
  },
  headerTitle: {
    ...typography.h4,
    flex: 1,
    textAlign: "center",
  },
  editButton: {
    padding: 4,
  },
  editButtonText: {
    ...typography.bodyBold,
  },
  scrollView: {
    flex: 1,
  },
  completionCard: {
    margin: spacing.md,
    alignItems: "center",
  },
  completionLabel: {
    ...typography.body,
    marginBottom: spacing.sm,
  },
  completionBar: {
    width: "100%",
    height: 8,
    borderRadius: borderRadius.full,
    overflow: "hidden",
    marginBottom: spacing.sm,
  },
  completionFill: {
    height: "100%",
  },
  completionText: {
    ...typography.bodyBold,
  },
  section: {
    margin: spacing.md,
    marginTop: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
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
  inputValue: {
    ...typography.body,
    paddingVertical: spacing.sm,
  },
  inputHint: {
    ...typography.caption,
    marginTop: spacing.xs / 2,
  },
  saveButtonContainer: {
    padding: spacing.md,
    paddingTop: 0,
  },
});

