import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Image, Alert, ActivityIndicator } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { colors, spacing, typography, borderRadius } from "../theme";

interface DocumentUploadProps {
  label: string;
  documentType: "drivingLicense" | "vehicleRC" | "aadhar";
  currentUrl?: string;
  onUpload: (uri: string) => Promise<void>;
  onRemove?: () => void;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  label,
  documentType,
  currentUrl,
  onUpload,
  onRemove,
}) => {
  const [uploading, setUploading] = useState(false);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Please grant camera roll permissions to upload documents");
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setUploading(true);
        try {
          await onUpload(result.assets[0].uri);
        } catch (error) {
          Alert.alert("Error", "Failed to upload document");
        } finally {
          setUploading(false);
        }
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Please grant camera permissions to take photos");
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setUploading(true);
        try {
          await onUpload(result.assets[0].uri);
        } catch (error) {
          Alert.alert("Error", "Failed to upload document");
        } finally {
          setUploading(false);
        }
      }
    } catch (error) {
      Alert.alert("Error", "Failed to take photo");
    }
  };

  const showUploadOptions = () => {
    Alert.alert(
      "Upload Document",
      "Choose an option",
      [
        { text: "Camera", onPress: takePhoto },
        { text: "Gallery", onPress: pickImage },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  if (currentUrl) {
    return (
      <View style={styles.container}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.previewContainer}>
          <Image source={{ uri: currentUrl }} style={styles.previewImage} />
          <View style={styles.previewActions}>
            <Pressable
              onPress={showUploadOptions}
              style={styles.actionButton}
              disabled={uploading}
            >
              {uploading ? (
                <ActivityIndicator size="small" color={colors.primary[600]} />
              ) : (
                <Text style={styles.actionButtonText}>Change</Text>
              )}
            </Pressable>
            {onRemove && (
              <Pressable
                onPress={onRemove}
                style={[styles.actionButton, styles.removeButton]}
                disabled={uploading}
              >
                <Text style={[styles.actionButtonText, styles.removeButtonText]}>Remove</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={showUploadOptions}
        style={styles.uploadButton}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator size="small" color={colors.primary[600]} />
        ) : (
          <>
            <Text style={styles.uploadIcon}>📄</Text>
            <Text style={styles.uploadText}>Upload Document</Text>
          </>
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.body,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  uploadButton: {
    borderWidth: 2,
    borderColor: colors.border.medium,
    borderStyle: "dashed",
    borderRadius: borderRadius.md,
    padding: spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background.secondary,
  },
  uploadIcon: {
    fontSize: 32,
    marginBottom: spacing.sm,
  },
  uploadText: {
    ...typography.body,
    color: colors.text.secondary,
  },
  previewContainer: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: borderRadius.md,
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  previewActions: {
    flexDirection: "row",
    padding: spacing.sm,
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primary[600],
    alignItems: "center",
  },
  actionButtonText: {
    ...typography.captionBold,
    color: colors.text.inverse,
  },
  removeButton: {
    backgroundColor: colors.error[600],
  },
  removeButtonText: {
    color: colors.text.inverse,
  },
});

