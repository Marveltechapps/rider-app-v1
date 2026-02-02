import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert, ActivityIndicator } from "react-native";
import { colors, spacing, typography, borderRadius } from "../theme";

interface SOSButtonProps {
  onPress: () => Promise<void>;
  disabled?: boolean;
}

export const SOSButton: React.FC<SOSButtonProps> = ({ onPress, disabled }) => {
  const [pressing, setPressing] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handlePress = async () => {
    if (disabled || processing) return;

    Alert.alert(
      "Emergency SOS",
      "Are you sure you want to trigger an emergency alert? This will notify support immediately.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Alert",
          style: "destructive",
          onPress: async () => {
            setProcessing(true);
            try {
              await onPress();
              Alert.alert("Alert Sent", "Emergency alert has been sent. Support will contact you shortly.");
            } catch (error) {
              Alert.alert("Error", "Failed to send emergency alert. Please try again.");
            } finally {
              setProcessing(false);
            }
          },
        },
      ]
    );
  };

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={() => setPressing(true)}
      onPressOut={() => setPressing(false)}
      disabled={disabled || processing}
      style={[
        styles.button,
        pressing && styles.buttonPressed,
        (disabled || processing) && styles.buttonDisabled,
      ]}
    >
      {processing ? (
        <ActivityIndicator size="large" color={colors.text.inverse} />
      ) : (
        <>
          <Text style={styles.icon}>🚨</Text>
          <Text style={styles.text}>SOS</Text>
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.error[600],
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.error[600],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonPressed: {
    transform: [{ scale: 0.95 }],
    shadowOpacity: 0.3,
  },
  buttonDisabled: {
    backgroundColor: colors.gray[400],
    shadowOpacity: 0,
  },
  icon: {
    fontSize: 32,
    marginBottom: spacing.xs / 2,
  },
  text: {
    ...typography.captionBold,
    color: colors.text.inverse,
    fontSize: 12,
    letterSpacing: 1,
  },
});

