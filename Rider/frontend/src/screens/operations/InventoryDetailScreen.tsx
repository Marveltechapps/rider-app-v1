import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  InventoryItem,
  InventoryStatus,
  operationsService,
} from "../../services/operationsService";
import { useTheme } from "../../theme/ThemeContext";
import { Icon } from "../../components/Icon";

type Props = {
  itemId: string;
  onBack: () => void;
};

const statusOptions: InventoryStatus[] = ["available", "low", "reserved", "damaged"];

export const InventoryDetailScreen: React.FC<Props> = ({ itemId, onBack }) => {
  const { colors } = useTheme();
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [quantity, setQuantity] = useState<string>("0");
  const [status, setStatus] = useState<InventoryStatus>("available");

  useEffect(() => {
    let mounted = true;
    const loadItem = async () => {
      try {
        const data = await operationsService.getInventoryItem(itemId);
        if (mounted) {
          setItem(data);
          setQuantity(String(data.quantityAvailable));
          setStatus(data.status);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    loadItem();
    return () => {
      mounted = false;
    };
  }, [itemId]);

  const handleSave = async () => {
    if (!item) return;
    const parsedQuantity = Number(quantity);
    if (Number.isNaN(parsedQuantity) || parsedQuantity < 0) {
      Alert.alert("Invalid Quantity", "Please enter a valid quantity value.");
      return;
    }

    setSaving(true);
    try {
      const updated = await operationsService.updateInventoryItem(item.id, {
        status,
        quantityAvailable: parsedQuantity,
      });
      setItem(updated);
      Alert.alert("Saved", "Inventory item updated successfully.");
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to update inventory item"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || !item) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading inventory item…</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={onBack}>
          <Icon name="chevron-left" />
        </Pressable>
        <Text style={styles.title}>Inventory Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>SKU</Text>
        <Text style={styles.value}>{item.sku}</Text>

        <Text style={styles.label}>Item Name</Text>
        <Text style={styles.value}>{item.name}</Text>

        <Text style={styles.label}>Warehouse</Text>
        <Text style={styles.value}>{item.warehouseCode}</Text>

        {item.batch && (
          <>
            <Text style={styles.label}>Batch</Text>
            <Text style={styles.value}>{item.batch}</Text>
          </>
        )}

        {item.temperatureBand && (
          <>
            <Text style={styles.label}>Temperature Band</Text>
            <Text style={styles.value}>{item.temperatureBand}</Text>
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Adjust Stock</Text>

        <Text style={styles.label}>Quantity Available</Text>
        <TextInput
          keyboardType="numeric"
          style={styles.input}
          value={quantity}
          onChangeText={setQuantity}
        />

        <Text style={styles.label}>Status</Text>
        <View style={styles.statusRow}>
          {statusOptions.map((option) => {
            const isActive = status === option;
            return (
              <Pressable
                key={option}
                style={[
                  styles.statusChip,
                  isActive && { backgroundColor: colors.primary[600] },
                ]}
                onPress={() => setStatus(option)}
              >
                <Text
                  style={[
                    styles.statusChipText,
                    { color: isActive ? "#fff" : colors.text.secondary },
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          style={[
            styles.saveButton,
            { backgroundColor: colors.primary[600] },
            saving && { opacity: 0.7 },
          ]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Save changes</Text>
          )}
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Text style={styles.timestamp}>
          Last updated {new Date(item.lastUpdated).toLocaleString()}
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7F9",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    elevation: 1,
  },
  label: {
    fontSize: 13,
    color: "#94A3B8",
    textTransform: "uppercase",
    marginTop: 12,
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F172A",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginTop: 6,
  },
  statusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  statusChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "#F1F5F9",
  },
  statusChipText: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  saveButton: {
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    paddingHorizontal: 20,
  },
  timestamp: {
    fontSize: 12,
    color: "#94A3B8",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: "#64748B",
  },
});


