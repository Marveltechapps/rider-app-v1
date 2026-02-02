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
import * as ImagePicker from "expo-image-picker";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { SOSButton } from "../components/SOSButton";
import { colors, spacing, typography, borderRadius } from "../theme";
import { incidentService, type Incident } from "../services/incidentService";
import { locationService } from "../services/locationService";

interface IncidentScreenProps {
  token: string;
  riderId: string;
  onBack: () => void;
}

type IncidentType = "accident" | "customer_issue" | "vehicle_breakdown" | "safety_concern" | "other";

export const IncidentScreen: React.FC<IncidentScreenProps> = ({
  token,
  riderId,
  onBack,
}) => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Form fields
  const [incidentType, setIncidentType] = useState<IncidentType>("other");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");

  useEffect(() => {
    loadIncidents();
  }, []);

  const loadIncidents = async () => {
    setLoading(true);
    try {
      const incidentList = await incidentService.getIncidents(token, 50);
      setIncidents(incidentList);
    } catch (error) {
      console.error("Failed to load incidents:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSOS = async () => {
    try {
      const location = await locationService.getCurrentLocation();
      if (!location) {
        Alert.alert("Error", "Could not get current location");
        return;
      }
      const incident = await incidentService.triggerSOS(token, {
        lat: location.latitude,
        lng: location.longitude,
      });
      setIncidents([incident, ...incidents]);
      Alert.alert("SOS Sent", "Emergency alert has been sent. Support will contact you shortly.");
    } catch (error) {
      console.error("Failed to trigger SOS:", error);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Please grant camera roll permissions");
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setPhotos([...photos, result.assets[0].uri]);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Please grant camera permissions");
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setPhotos([...photos, result.assets[0].uri]);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to take photo");
    }
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      Alert.alert("Error", "Please provide a description");
      return;
    }

    setSubmitting(true);
    try {
      const location = await locationService.getCurrentLocation().catch(() => null);
      
      const incident = await incidentService.createIncident(token, {
        type: incidentType,
        description: description.trim(),
        location: location
          ? {
              lat: location.latitude,
              lng: location.longitude,
            }
          : undefined,
        photos: photos.length > 0 ? photos : undefined,
        priority,
      });

      setIncidents([incident, ...incidents]);
      setShowForm(false);
      setDescription("");
      setPhotos([]);
      setIncidentType("other");
      setPriority("medium");
      Alert.alert("Success", "Incident reported successfully");
    } catch (error) {
      Alert.alert("Error", "Failed to report incident");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "resolved":
      case "closed":
        return colors.success[600];
      case "acknowledged":
        return colors.info?.[600] || colors.primary[600];
      case "pending":
        return colors.warning[600];
      default:
        return colors.gray[600];
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return colors.error[600];
      case "high":
        return colors.warning[600];
      case "medium":
        return colors.info?.[600] || colors.primary[600];
      case "low":
        return colors.gray[600];
      default:
        return colors.gray[600];
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading incidents...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Incidents</Text>
        <Pressable onPress={() => setShowForm(!showForm)} style={styles.addButton}>
          <Text style={styles.addButtonText}>{showForm ? "Cancel" : "+"}</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.scrollView}>
        {showForm ? (
          <Card style={styles.formCard}>
            <Text style={styles.formTitle}>Report Incident</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Incident Type</Text>
              <View style={styles.typeSelector}>
                {(["accident", "customer_issue", "vehicle_breakdown", "safety_concern", "other"] as IncidentType[]).map(
                  (type) => (
                    <Pressable
                      key={type}
                      onPress={() => setIncidentType(type)}
                      style={[
                        styles.typeButton,
                        incidentType === type && styles.typeButtonActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.typeButtonText,
                          incidentType === type && styles.typeButtonTextActive,
                        ]}
                      >
                        {type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                      </Text>
                    </Pressable>
                  )
                )}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Priority</Text>
              <View style={styles.prioritySelector}>
                {(["low", "medium", "high", "urgent"] as const).map((p) => (
                  <Pressable
                    key={p}
                    onPress={() => setPriority(p)}
                    style={[
                      styles.priorityButton,
                      priority === p && styles.priorityButtonActive,
                      { borderColor: getPriorityColor(p) },
                      priority === p && { backgroundColor: getPriorityColor(p) },
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityButtonText,
                        priority === p && styles.priorityButtonTextActive,
                      ]}
                    >
                      {p.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={styles.textArea}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe the incident..."
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Photos ({photos.length})</Text>
              <View style={styles.photoActions}>
                <Button
                  title="📷 Take Photo"
                  onPress={takePhoto}
                  variant="outline"
                  style={styles.photoButton}
                />
                <Button
                  title="🖼️ Choose from Gallery"
                  onPress={pickImage}
                  variant="outline"
                  style={styles.photoButton}
                />
              </View>
            </View>

            <Button
              title="Submit Report"
              onPress={handleSubmit}
              loading={submitting}
              disabled={!description.trim()}
              fullWidth
            />
          </Card>
        ) : (
          <View style={styles.sosContainer}>
            <SOSButton onPress={handleSOS} />
            <Text style={styles.sosLabel}>Emergency SOS</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Incident History</Text>
          {incidents.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>No incidents reported</Text>
            </Card>
          ) : (
            incidents.map((incident) => (
              <Card key={incident._id} style={styles.incidentCard}>
                <View style={styles.incidentHeader}>
                  <View>
                    <Text style={styles.incidentNumber}>#{incident.incidentNumber}</Text>
                    <Text style={styles.incidentType}>
                      {incident.type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                    </Text>
                  </View>
                  <View style={styles.badges}>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusColor(incident.status) },
                      ]}
                    >
                      <Text style={styles.statusText}>
                        {incident.status.toUpperCase()}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.priorityBadge,
                        { backgroundColor: getPriorityColor(incident.priority) },
                      ]}
                    >
                      <Text style={styles.priorityText}>
                        {incident.priority.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                </View>
                <Text style={styles.incidentDescription}>{incident.description}</Text>
                <Text style={styles.incidentDate}>
                  {new Date(incident.reportedAt).toLocaleString()}
                </Text>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.background.primary,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    padding: 4,
  },
  backButtonText: {
    ...typography.bodyBold,
    color: colors.primary[600],
  },
  headerTitle: {
    ...typography.h4,
    color: colors.text.primary,
    flex: 1,
    textAlign: "center",
  },
  addButton: {
    padding: 4,
  },
  addButtonText: {
    ...typography.h3,
    color: colors.primary[600],
  },
  scrollView: {
    flex: 1,
  },
  sosContainer: {
    alignItems: "center",
    padding: spacing.xl,
    marginTop: spacing.md,
  },
  sosLabel: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  formCard: {
    margin: spacing.md,
  },
  formTitle: {
    ...typography.h4,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    ...typography.body,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  typeSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  typeButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  typeButtonActive: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[600],
  },
  typeButtonText: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  typeButtonTextActive: {
    color: colors.text.inverse,
    fontWeight: "600",
  },
  prioritySelector: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    borderWidth: 2,
    alignItems: "center",
  },
  priorityButtonActive: {},
  priorityButtonText: {
    ...typography.captionBold,
    color: colors.text.secondary,
  },
  priorityButtonTextActive: {
    color: colors.text.inverse,
  },
  textArea: {
    ...typography.body,
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
    color: colors.text.primary,
    minHeight: 100,
  },
  photoActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  photoButton: {
    flex: 1,
  },
  section: {
    padding: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  emptyCard: {
    alignItems: "center",
    padding: spacing.xl,
  },
  emptyText: {
    ...typography.body,
    color: colors.text.secondary,
  },
  incidentCard: {
    marginBottom: spacing.md,
  },
  incidentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.sm,
  },
  incidentNumber: {
    ...typography.bodyBold,
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  incidentType: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  badges: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    ...typography.captionBold,
    color: colors.text.inverse,
    fontSize: 10,
  },
  priorityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  priorityText: {
    ...typography.captionBold,
    color: colors.text.inverse,
    fontSize: 10,
  },
  incidentDescription: {
    ...typography.body,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  incidentDate: {
    ...typography.small,
    color: colors.text.tertiary,
  },
});

