import React, { useRef } from 'react';
import { View, StyleSheet, Pressable, Text, Alert } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { Canvas, Path, Skia, useCanvasRef, useTouchHandler } from '@shopify/react-native-skia';

interface SignatureCaptureProps {
  onSave: (signature: string) => void;
  onCancel: () => void;
}

export const SignatureCapture: React.FC<SignatureCaptureProps> = ({
  onSave,
  onCancel,
}) => {
  const canvasRef = useCanvasRef();
  const viewRef = useRef<View>(null);
  const [paths, setPaths] = React.useState<any[]>([]);
  const [currentPath, setCurrentPath] = React.useState<any>(null);

  const onTouch = useTouchHandler({
    onStart: (event) => {
      const newPath = Skia.Path.Make();
      newPath.moveTo(event.x, event.y);
      setCurrentPath({
        path: newPath,
        paint: Skia.Paint(),
      });
    },
    onActive: (event) => {
      if (currentPath) {
        const updatedPath = currentPath.path.copy();
        updatedPath.lineTo(event.x, event.y);
        setCurrentPath({
          ...currentPath,
          path: updatedPath,
        });
      }
    },
    onEnd: () => {
      if (currentPath) {
        setPaths([...paths, currentPath]);
        setCurrentPath(null);
      }
    },
  });

  const handleClear = () => {
    setPaths([]);
    setCurrentPath(null);
  };

  const handleSave = async () => {
    if (paths.length === 0 && !currentPath) {
      Alert.alert('No Signature', 'Please draw a signature before saving');
      return;
    }

    try {
      // Capture the signature as an image
      if (viewRef.current) {
        const uri = await captureRef(viewRef, {
          format: 'png',
          quality: 0.9,
        });
        onSave(uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture signature');
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Customer Signature</Text>
      <Text style={styles.subtitle}>Ask customer to sign below</Text>

      <View ref={viewRef} style={styles.canvasContainer}>
        <Canvas
          ref={canvasRef}
          style={styles.canvas}
          onTouch={onTouch}
        >
          {paths.map((p, index) => (
            <Path
              key={index}
              path={p.path}
              paint={p.paint}
              style="stroke"
              strokeWidth={3}
              color="#111827"
            />
          ))}
          {currentPath && (
            <Path
              path={currentPath.path}
              paint={currentPath.paint}
              style="stroke"
              strokeWidth={3}
              color="#111827"
            />
          )}
        </Canvas>
        
        <View style={styles.signHereLine} />
        <Text style={styles.signHereText}>Sign Here</Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.clearButton} onPress={handleClear}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </Pressable>

        <View style={styles.mainActions}>
          <Pressable style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>

          <Pressable style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Signature</Text>
          </Pressable>
        </View>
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
  canvasContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    marginBottom: 24,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  canvas: {
    flex: 1,
    width: '100%',
  },
  signHereLine: {
    position: 'absolute',
    bottom: 60,
    left: 40,
    right: 40,
    height: 2,
    backgroundColor: '#D1D5DB',
  },
  signHereText: {
    position: 'absolute',
    bottom: 40,
    fontSize: 14,
    color: '#9CA3AF',
  },
  actions: {
    gap: 12,
  },
  clearButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
  mainActions: {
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
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

