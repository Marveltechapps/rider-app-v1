import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, Pressable, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

interface PhotoProofCaptureProps {
  onCapture: (photoUri: string) => void;
  onCancel: () => void;
}

export const PhotoProofCapture: React.FC<PhotoProofCaptureProps> = ({
  onCapture,
  onCancel,
}) => {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const takePhoto = async () => {
    try {
      // Request camera permissions
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Camera permission is required to take delivery photos'
        );
        return;
      }

      setLoading(true);

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const retakePhoto = () => {
    setPhotoUri(null);
    takePhoto();
  };

  const handleSave = () => {
    if (photoUri) {
      onCapture(photoUri);
    } else {
      Alert.alert('No Photo', 'Please take a photo before saving');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Delivery Photo</Text>
      <Text style={styles.subtitle}>Take a photo as proof of delivery</Text>

      <View style={styles.photoContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#10B981" />
            <Text style={styles.loadingText}>Opening camera...</Text>
          </View>
        ) : photoUri ? (
          <>
            <Image source={{ uri: photoUri }} style={styles.photo} />
            <Pressable style={styles.retakeButton} onPress={retakePhoto}>
              <Text style={styles.retakeButtonText}>📷 Retake Photo</Text>
            </Pressable>
          </>
        ) : (
          <Pressable style={styles.takePictureButton} onPress={takePhoto}>
            <Text style={styles.cameraIcon}>📷</Text>
            <Text style={styles.takePictureText}>Tap to Take Photo</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.tips}>
        <Text style={styles.tipsTitle}>📌 Tips for good photo:</Text>
        <Text style={styles.tipText}>• Ensure package is clearly visible</Text>
        <Text style={styles.tipText}>• Take photo at delivery location</Text>
        <Text style={styles.tipText}>• Make sure photo is not blurry</Text>
        <Text style={styles.tipText}>• Include any landmarks if possible</Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>

        <Pressable
          style={[styles.saveButton, !photoUri && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!photoUri}
        >
          <Text style={styles.saveButtonText}>Save & Continue</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 24,
    textAlign: 'center',
  },
  photoContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    marginBottom: 24,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  photo: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  takePictureButton: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  cameraIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  takePictureText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
  },
  retakeButton: {
    position: 'absolute',
    bottom: 20,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  retakeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  tips: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#92400E',
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

