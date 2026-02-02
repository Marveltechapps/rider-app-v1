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
import { colors, spacing, typography, borderRadius } from "../theme";
import { payoutService } from "../services/payoutService";

interface PayoutRequestScreenProps {
  token: string;
  riderId: string;
  availableAmount: number;
  onSuccess: () => void;
  onBack: () => void;
}

type PaymentMethod = "bank_transfer" | "upi" | "wallet";

export const PayoutRequestScreen: React.FC<PayoutRequestScreenProps> = ({
  token,
  riderId,
  availableAmount,
  onSuccess,
  onBack,
}) => {
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [period, setPeriod] = useState<"week" | "month">("week");
  const [submitting, setSubmitting] = useState(false);

  // Account details based on payment method
  const [upiId, setUpiId] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [walletId, setWalletId] = useState("");

  const maxAmount = availableAmount;
  const minAmount = 10000; // ₹100 minimum

  const handleAmountChange = (value: string) => {
    const numValue = value.replace(/[^0-9]/g, "");
    const amountInPaise = parseInt(numValue) * 100;
    if (amountInPaise <= maxAmount) {
      setAmount(numValue);
    }
  };

  const handleSubmit = async () => {
    // Validation
    const amountInPaise = parseInt(amount) * 100;
    if (!amount || amountInPaise < minAmount) {
      Alert.alert("Error", `Minimum payout amount is ₹${minAmount / 100}`);
      return;
    }

    if (amountInPaise > maxAmount) {
      Alert.alert("Error", `Maximum available amount is ₹${Math.round(maxAmount / 100)}`);
      return;
    }

    if (paymentMethod === "upi" && !upiId.trim()) {
      Alert.alert("Error", "Please enter your UPI ID");
      return;
    }

      if (paymentMethod === "bank_transfer") {
        if (!accountNumber.trim() || !ifscCode.trim() || !accountHolderName.trim()) {
          Alert.alert("Error", "Please fill all bank account details (Account Number, IFSC Code, Account Holder Name)");
          return;
        }
      }

    if (paymentMethod === "wallet" && !walletId.trim()) {
      Alert.alert("Error", "Please enter your wallet ID");
      return;
    }

    setSubmitting(true);

    try {
      // Calculate period dates
      const endDate = new Date();
      const startDate = new Date();
      if (period === "week") {
        startDate.setDate(startDate.getDate() - 7);
      } else {
        startDate.setMonth(startDate.getMonth() - 1);
      }

      const accountDetails: any = {};
      if (paymentMethod === "upi") {
        accountDetails.upiId = upiId.trim();
      } else if (paymentMethod === "bank_transfer") {
        accountDetails.accountNumber = accountNumber.trim();
        accountDetails.ifscCode = ifscCode.trim();
        accountDetails.accountHolderName = accountHolderName.trim();
      } else {
        accountDetails.walletId = walletId.trim();
      }

      await payoutService.createPayoutRequest(token, {
        periodStart: startDate,
        periodEnd: endDate,
        method: paymentMethod,
        accountDetails,
      });

      Alert.alert("Success", "Payout request submitted successfully", [
        { text: "OK", onPress: onSuccess },
      ]);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to submit payout request"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Request Payout</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView}>
        <Card style={styles.amountCard}>
          <Text style={styles.amountLabel}>Available Amount</Text>
          <Text style={styles.amountValue}>₹{Math.round(availableAmount / 100)}</Text>
        </Card>

        <Card style={styles.formCard}>
          <Text style={styles.sectionTitle}>Amount</Text>
          <View style={styles.amountInputContainer}>
            <Text style={styles.currencySymbol}>₹</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0"
              value={amount}
              onChangeText={handleAmountChange}
              keyboardType="numeric"
              maxLength={6}
            />
          </View>
          <Text style={styles.amountHint}>
            Min: ₹{minAmount / 100} • Max: ₹{Math.round(maxAmount / 100)}
          </Text>

          <View style={styles.quickAmounts}>
            <Pressable
              onPress={() => setAmount(String(Math.round(maxAmount / 100)))}
              style={styles.quickAmountButton}
            >
              <Text style={styles.quickAmountText}>Max</Text>
            </Pressable>
            <Pressable
              onPress={() => setAmount("500")}
              style={styles.quickAmountButton}
            >
              <Text style={styles.quickAmountText}>₹500</Text>
            </Pressable>
            <Pressable
              onPress={() => setAmount("1000")}
              style={styles.quickAmountButton}
            >
              <Text style={styles.quickAmountText}>₹1000</Text>
            </Pressable>
          </View>
        </Card>

        <Card style={styles.formCard}>
          <Text style={styles.sectionTitle}>Period</Text>
          <View style={styles.periodSelector}>
            <Pressable
              onPress={() => setPeriod("week")}
              style={[
                styles.periodButton,
                period === "week" && styles.periodButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  period === "week" && styles.periodButtonTextActive,
                ]}
              >
                Last Week
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setPeriod("month")}
              style={[
                styles.periodButton,
                period === "month" && styles.periodButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  period === "month" && styles.periodButtonTextActive,
                ]}
              >
                Last Month
              </Text>
            </Pressable>
          </View>
        </Card>

        <Card style={styles.formCard}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.paymentMethods}>
            {(["upi", "bank_transfer", "wallet"] as PaymentMethod[]).map((method) => (
              <Pressable
                key={method}
                onPress={() => setPaymentMethod(method)}
                style={[
                  styles.paymentMethodButton,
                  paymentMethod === method && styles.paymentMethodButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.paymentMethodText,
                    paymentMethod === method && styles.paymentMethodTextActive,
                  ]}
                >
                  {method === "upi"
                    ? "📱 UPI"
                    : method === "bank_transfer"
                    ? "🏦 Bank Transfer"
                    : "💳 Wallet"}
                </Text>
              </Pressable>
            ))}
          </View>

          {paymentMethod === "upi" && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>UPI ID</Text>
              <TextInput
                style={styles.input}
                placeholder="yourname@upi"
                value={upiId}
                onChangeText={setUpiId}
                autoCapitalize="none"
              />
            </View>
          )}

          {paymentMethod === "bank_transfer" && (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Account Holder Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="John Doe"
                  value={accountHolderName}
                  onChangeText={setAccountHolderName}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Account Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1234567890"
                  value={accountNumber}
                  onChangeText={setAccountNumber}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>IFSC Code</Text>
                <TextInput
                  style={styles.input}
                  placeholder="ABCD0123456"
                  value={ifscCode}
                  onChangeText={setIfscCode}
                  autoCapitalize="characters"
                />
              </View>
            </>
          )}

          {paymentMethod === "wallet" && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Wallet ID / Phone Number</Text>
              <TextInput
                style={styles.input}
                placeholder="9876543210"
                value={walletId}
                onChangeText={setWalletId}
                keyboardType="numeric"
              />
            </View>
          )}
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerSummary}>
          <Text style={styles.footerLabel}>Request Amount:</Text>
          <Text style={styles.footerAmount}>
            ₹{amount || "0"}
          </Text>
        </View>
        <Button
          title="Submit Request"
          onPress={handleSubmit}
          loading={submitting}
          disabled={!amount || parseInt(amount) * 100 < minAmount}
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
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
  placeholder: {
    width: 60,
  },
  scrollView: {
    flex: 1,
  },
  amountCard: {
    margin: spacing.md,
    alignItems: "center",
    padding: spacing.lg,
  },
  amountLabel: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  amountValue: {
    ...typography.h1,
    color: colors.primary[600],
    fontWeight: "700",
  },
  formCard: {
    margin: spacing.md,
    marginTop: 0,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  amountInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.border.light,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  currencySymbol: {
    ...typography.h3,
    color: colors.text.primary,
    marginRight: spacing.xs,
  },
  amountInput: {
    flex: 1,
    ...typography.h2,
    color: colors.text.primary,
    paddingVertical: spacing.md,
  },
  amountHint: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  quickAmounts: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  quickAmountButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  quickAmountText: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  periodSelector: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  periodButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    alignItems: "center",
  },
  periodButtonActive: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[600],
  },
  periodButtonText: {
    ...typography.body,
    color: colors.text.secondary,
  },
  periodButtonTextActive: {
    color: colors.text.inverse,
    fontWeight: "600",
  },
  paymentMethods: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  paymentMethodButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    alignItems: "center",
  },
  paymentMethodButtonActive: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[600],
  },
  paymentMethodText: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  paymentMethodTextActive: {
    color: colors.text.inverse,
    fontWeight: "600",
  },
  inputGroup: {
    marginTop: spacing.md,
  },
  inputLabel: {
    ...typography.body,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  input: {
    ...typography.body,
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
    color: colors.text.primary,
  },
  footer: {
    backgroundColor: colors.background.primary,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  footerSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  footerLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  footerAmount: {
    ...typography.h3,
    color: colors.text.primary,
    fontWeight: "700",
  },
});

