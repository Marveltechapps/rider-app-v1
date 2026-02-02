import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { apiClient } from '../../services/apiClient';
import { Icon } from '../../components/Icon';
import { spacing, typography, borderRadius } from '../../theme';
import { makeAccessibleButton, makeAccessibleInput } from '../../theme/accessibility';

interface Message {
  id: string;
  sender: 'rider' | 'support';
  text: string;
  timestamp: string;
  delivered: boolean;
  read: boolean;
}

interface LiveChatScreenProps {
  token: string;
  riderId: string;
  onBack: () => void;
}

export const LiveChatScreen: React.FC<LiveChatScreenProps> = ({
  token,
  riderId,
  onBack,
}) => {
  const { colors } = useTheme();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [supportTyping, setSupportTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadChatHistory();
    
    // Simulate WebSocket for real-time updates
    const interval = setInterval(() => {
      // In production, this would be real WebSocket updates
      checkForNewMessages();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const loadChatHistory = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<{ messages: Message[] }>(
        `/api/support/chat/history?riderId=${riderId}`
      );
      setMessages(response.messages || []);
    } catch (error) {
      console.error('Failed to load chat history:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkForNewMessages = async () => {
    try {
      const lastMessageId = messages[messages.length - 1]?.id;
      const response = await apiClient.get<{ messages: Message[]; typing: boolean }>(
        `/api/support/chat/updates?riderId=${riderId}&after=${lastMessageId || ''}`
      );
      
      if (response.messages && response.messages.length > 0) {
        setMessages((prev) => [...prev, ...response.messages]);
      }
      
      setSupportTyping(response.typing || false);
    } catch (error) {
      // Silently fail for polling
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || sending) return;

    const text = inputText.trim();
    setInputText('');
    setSending(true);

    // Optimistic update
    const tempMessage: Message = {
      id: `temp_${Date.now()}`,
      sender: 'rider',
      text,
      timestamp: new Date().toISOString(),
      delivered: false,
      read: false,
    };

    setMessages((prev) => [...prev, tempMessage]);

    try {
      const response = await apiClient.post<{ message: Message }>(
        '/api/support/chat/send',
        {
          riderId,
          text,
        }
      );

      // Replace temp message with server message
      setMessages((prev) =>
        prev.map((m) => (m.id === tempMessage.id ? response.message : m))
      );
    } catch (error) {
      console.error('Failed to send message:', error);
      // Remove temp message on error
      setMessages((prev) => prev.filter((m) => m.id !== tempMessage.id));
    } finally {
      setSending(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isRider = item.sender === 'rider';

    return (
      <View
        style={[
          styles.messageBubble,
          isRider
            ? [styles.riderBubble, { backgroundColor: colors.primary[600] }]
            : [styles.supportBubble, { backgroundColor: colors.background.secondary, borderColor: colors.border.light }],
        ]}
      >
        {!isRider && (
          <Text style={[styles.senderName, { color: colors.text.secondary }]} allowFontScaling={true}>
            Support Agent
          </Text>
        )}
        <Text style={[styles.messageText, isRider && { color: colors.text.inverse }]} allowFontScaling={true}>
          {item.text}
        </Text>
        <View style={styles.messageFooter}>
          <Text
            style={[
              styles.messageTime,
              { color: isRider ? colors.text.inverse : colors.text.tertiary },
            ]}
            allowFontScaling={true}
          >
            {new Date(item.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
          {isRider && (
            <Text style={[styles.messageStatus, { color: colors.text.inverse }]} allowFontScaling={true}>
              {item.read ? '✓✓' : item.delivered ? '✓' : '○'}
            </Text>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
            Loading chat...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable
          onPress={onBack}
          style={styles.backButton}
          {...makeAccessibleButton('Go back', 'Double tap to go back to help center')}
        >
          <Icon name="chevron-left" size="md" color={colors.primary[600]} />
          <Text style={[styles.backButtonText, { color: colors.primary[600] }]} allowFontScaling={true}>Back</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.text.primary }]} allowFontScaling={true}>
            Live Support
          </Text>
          {supportTyping && (
            <Text style={[styles.typingIndicator, { color: colors.success[600] }]} allowFontScaling={true}>
              typing...
            </Text>
          )}
        </View>
        <View style={{ width: 60 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        />

        <View style={[styles.inputContainer, { backgroundColor: colors.background.primary, borderTopColor: colors.border.light }]}>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background.secondary, color: colors.text.primary }]}
            placeholder="Type a message..."
            placeholderTextColor={colors.text.tertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            {...makeAccessibleInput('Message input', 'Type your message to support')}
          />
          <Pressable
            style={[
              styles.sendButton,
              { backgroundColor: colors.primary[600] },
              (!inputText.trim() || sending) && { opacity: 0.5 },
            ]}
            onPress={sendMessage}
            disabled={!inputText.trim() || sending}
            {...makeAccessibleButton(
              sending ? 'Sending message' : 'Send message',
              'Double tap to send your message'
            )}
          >
            {sending ? (
              <ActivityIndicator color={colors.text.inverse} size="small" />
            ) : (
              <Icon name="chevron-right" size="md" color={colors.text.inverse} />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  backButtonText: {
    ...typography.body,
    fontWeight: '600',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  typingIndicator: {
    fontSize: 12,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  messagesList: {
    padding: 16,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  riderBubble: {
    alignSelf: 'flex-end',
  },
  supportBubble: {
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  senderName: {
    ...typography.caption,
    fontWeight: '600',
    marginBottom: spacing.xs / 2,
  },
  messageText: {
    ...typography.body,
    marginBottom: spacing.xs,
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  messageTime: {
    fontSize: 11,
  },
  messageStatus: {
    fontSize: 12,
    color: '#FFFFFF',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: spacing.md,
    borderTopWidth: 1,
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.full,
    ...typography.body,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

