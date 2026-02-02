import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "../components/Card";
import { colors, spacing, typography, borderRadius } from "../theme";
import { websocketService } from "../services/websocket";

interface ChatScreenProps {
  token: string;
  riderId: string;
  chatType: "customer" | "support" | "dispatch";
  chatId?: string;
  onBack: () => void;
}

interface Message {
  id: string;
  senderId: string;
  senderType: "rider" | "customer" | "support" | "dispatch";
  message: string;
  timestamp: Date;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  token,
  riderId,
  chatType,
  chatId,
  onBack,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    // Initialize WebSocket connection
    // In a real app, you'd connect to the chat room here
    // For now, we'll simulate with mock messages
    
    // Mock initial messages
    setMessages([
      {
        id: "1",
        senderId: chatType === "customer" ? "customer-1" : "support-1",
        senderType: chatType === "customer" ? "customer" : "support",
        message: chatType === "customer" 
          ? "Hello, I'm waiting for my delivery"
          : "Hello, how can we help you?",
        timestamp: new Date(),
      },
    ]);

    return () => {
      // Cleanup WebSocket connection
    };
  }, [chatType, chatId]);

  const handleSend = async () => {
    if (!message.trim() || sending) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: riderId,
      senderType: "rider",
      message: message.trim(),
      timestamp: new Date(),
    };

    setMessages([...messages, newMessage]);
    setMessage("");
    setSending(true);

    try {
      // In a real app, send via WebSocket
      // await websocketService.sendMessage(chatId, message.trim());
      
      // Simulate delay
      setTimeout(() => {
        setSending(false);
      }, 500);
    } catch (error) {
      console.error("Failed to send message:", error);
      setSending(false);
    }
  };

  const getSenderName = (senderType: string) => {
    switch (senderType) {
      case "rider":
        return "You";
      case "customer":
        return "Customer";
      case "support":
        return "Support";
      case "dispatch":
        return "Dispatch";
      default:
        return "Unknown";
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>
        <Text style={styles.headerTitle}>
          {chatType === "customer"
            ? "Customer Chat"
            : chatType === "support"
            ? "Support Chat"
            : "Dispatch Chat"}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg) => {
            const isRider = msg.senderType === "rider";
            return (
              <View
                key={msg.id}
                style={[
                  styles.messageBubble,
                  isRider ? styles.messageBubbleRider : styles.messageBubbleOther,
                ]}
              >
                <Text style={styles.senderName}>{getSenderName(msg.senderType)}</Text>
                <Text
                  style={[
                    styles.messageText,
                    isRider && styles.messageTextRider,
                  ]}
                >
                  {msg.message}
                </Text>
                <Text style={styles.messageTime}>
                  {msg.timestamp.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            value={message}
            onChangeText={setMessage}
            multiline
            maxLength={500}
          />
          <Pressable
            onPress={handleSend}
            style={[styles.sendButton, (!message.trim() || sending) && styles.sendButtonDisabled]}
            disabled={!message.trim() || sending}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.md,
  },
  messageBubble: {
    maxWidth: "75%",
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
  },
  messageBubbleRider: {
    alignSelf: "flex-end",
    backgroundColor: colors.primary[600],
  },
  messageBubbleOther: {
    alignSelf: "flex-start",
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  senderName: {
    ...typography.captionBold,
    color: colors.text.secondary,
    marginBottom: spacing.xs / 2,
    fontSize: 11,
  },
  messageText: {
    ...typography.body,
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  messageTextRider: {
    color: colors.text.inverse,
  },
  messageTime: {
    ...typography.small,
    color: colors.text.tertiary,
    fontSize: 10,
    alignSelf: "flex-end",
  },
  inputContainer: {
    flexDirection: "row",
    padding: spacing.md,
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    alignItems: "flex-end",
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    ...typography.body,
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.light,
    color: colors.text.primary,
    maxHeight: 100,
  },
  sendButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary[600],
  },
  sendButtonDisabled: {
    backgroundColor: colors.gray[400],
  },
  sendButtonText: {
    ...typography.bodyBold,
    color: colors.text.inverse,
  },
});

