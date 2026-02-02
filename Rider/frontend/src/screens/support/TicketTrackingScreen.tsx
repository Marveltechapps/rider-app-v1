/**
 * Ticket Tracking Screen
 * View and track support ticket status
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, typography, borderRadius } from '../../theme';
import { makeAccessibleButton } from '../../theme/accessibility';
import { apiClient } from '../../services/apiClient';

interface TicketTrackingScreenProps {
  token: string;
  riderId: string;
  onBack: () => void;
  onCreateTicket?: () => void;
}

interface SupportTicket {
  _id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  agentName?: string;
  messages: Array<{
    id: string;
    sender: 'rider' | 'agent';
    text: string;
    timestamp: string;
  }>;
}

export const TicketTrackingScreen: React.FC<TicketTrackingScreenProps> = ({
  token,
  riderId,
  onBack,
  onCreateTicket,
}) => {
  const { colors } = useTheme();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<{ tickets: SupportTicket[] }>(
        `/api/support/tickets?riderId=${riderId}`
      );
      setTickets(response.tickets || []);
    } catch (error) {
      console.error('Failed to load tickets:', error);
      // For demo purposes, use empty array
      setTickets([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTickets();
  };

  const getStatusColor = (status: SupportTicket['status']) => {
    switch (status) {
      case 'open':
        return colors.info[500];
      case 'in_progress':
        return colors.warning[500];
      case 'resolved':
        return colors.success[500];
      case 'closed':
        return colors.gray[500];
      default:
        return colors.gray[500];
    }
  };

  const getPriorityColor = (priority: SupportTicket['priority']) => {
    switch (priority) {
      case 'urgent':
        return colors.error[500];
      case 'high':
        return colors.warning[500];
      case 'medium':
        return colors.info[500];
      case 'low':
        return colors.gray[500];
      default:
        return colors.gray[500];
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (selectedTicket) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
          <Pressable
            onPress={() => setSelectedTicket(null)}
            style={styles.backButton}
            {...makeAccessibleButton('Go back', 'Double tap to go back to ticket list')}
          >
            <Icon name="chevron-left" size="md" color={colors.primary[600]} />
            <Text style={[styles.backButtonText, { color: colors.primary[600] }]} allowFontScaling={true}>Back</Text>
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text.primary }]} allowFontScaling={true}>
            Ticket #{selectedTicket.ticketNumber}
          </Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <Card style={[styles.ticketDetailCard, { backgroundColor: colors.background.primary }]}>
            <View style={styles.ticketHeader}>
              <View style={styles.ticketInfo}>
                <Text style={[styles.ticketSubject, { color: colors.text.primary }]} allowFontScaling={true}>
                  {selectedTicket.subject}
                </Text>
                <Text style={[styles.ticketCategory, { color: colors.text.secondary }]} allowFontScaling={true}>
                  {selectedTicket.category}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(selectedTicket.status) + '20' },
                ]}
              >
                <Text
                  style={[styles.statusText, { color: getStatusColor(selectedTicket.status) }]}
                  allowFontScaling={true}
                >
                  {selectedTicket.status.toUpperCase().replace('_', ' ')}
                </Text>
              </View>
            </View>

            <Text style={[styles.ticketDescription, { color: colors.text.primary }]} allowFontScaling={true}>
              {selectedTicket.description}
            </Text>

            <View style={styles.ticketMeta}>
              <View style={styles.metaRow}>
                <Text style={[styles.metaLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Created</Text>
                <Text style={[styles.metaValue, { color: colors.text.primary }]} allowFontScaling={true}>
                  {formatDate(selectedTicket.createdAt)}
                </Text>
              </View>
              {selectedTicket.agentName && (
                <View style={styles.metaRow}>
                  <Text style={[styles.metaLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Assigned To</Text>
                  <Text style={[styles.metaValue, { color: colors.text.primary }]} allowFontScaling={true}>
                    {selectedTicket.agentName}
                  </Text>
                </View>
              )}
              {selectedTicket.resolvedAt && (
                <View style={styles.metaRow}>
                  <Text style={[styles.metaLabel, { color: colors.text.secondary }]} allowFontScaling={true}>Resolved</Text>
                  <Text style={[styles.metaValue, { color: colors.text.primary }]} allowFontScaling={true}>
                    {formatDate(selectedTicket.resolvedAt)}
                  </Text>
                </View>
              )}
            </View>
          </Card>

          {/* Messages */}
          {selectedTicket.messages && selectedTicket.messages.length > 0 && (
            <Card style={[styles.messagesCard, { backgroundColor: colors.background.primary }]}>
              <Text style={[styles.messagesTitle, { color: colors.text.primary }]} allowFontScaling={true}>
                Conversation
              </Text>
              {selectedTicket.messages.map((message) => (
                <View
                  key={message.id}
                  style={[
                    styles.messageBubble,
                    {
                      backgroundColor: message.sender === 'rider' ? colors.primary[100] : colors.background.secondary,
                      alignSelf: message.sender === 'rider' ? 'flex-end' : 'flex-start',
                    },
                  ]}
                >
                  <Text style={[styles.messageSender, { color: colors.text.secondary }]} allowFontScaling={true}>
                    {message.sender === 'rider' ? 'You' : selectedTicket.agentName || 'Support Agent'}
                  </Text>
                  <Text style={[styles.messageText, { color: colors.text.primary }]} allowFontScaling={true}>
                    {message.text}
                  </Text>
                  <Text style={[styles.messageTime, { color: colors.text.tertiary }]} allowFontScaling={true}>
                    {formatDate(message.timestamp)}
                  </Text>
                </View>
              ))}
            </Card>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable
          onPress={onBack}
          style={styles.backButton}
          {...makeAccessibleButton('Go back', 'Double tap to go back to help center')}
        >
          <Icon name="chevron-left" size="md" color={colors.primary[600]} />
          <Text style={[styles.backButtonText, { color: colors.primary[600] }]} allowFontScaling={true}>Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]} allowFontScaling={true}>Support Tickets</Text>
        {onCreateTicket && (
          <Pressable
            onPress={onCreateTicket}
            style={styles.createButton}
            {...makeAccessibleButton('Create new ticket', 'Double tap to create a new support ticket')}
          >
            <Icon name="plus" size="md" color={colors.primary[600]} />
          </Pressable>
        )}
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]} allowFontScaling={true}>
            Loading tickets...
          </Text>
        </View>
      ) : tickets.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Icon name="message" size="xl" color={colors.text.tertiary} />
          <Text style={[styles.emptyText, { color: colors.text.secondary }]} allowFontScaling={true}>
            No support tickets
          </Text>
          <Text style={[styles.emptySubtext, { color: colors.text.tertiary }]} allowFontScaling={true}>
            {onCreateTicket
              ? 'Create a ticket to get help from our support team'
              : 'Your support tickets will appear here'}
          </Text>
          {onCreateTicket && (
            <Button
              title="Create Ticket"
              onPress={onCreateTicket}
              variant="primary"
              style={styles.createTicketButton}
              accessibilityLabel="Create new support ticket"
            />
          )}
        </Card>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[600]} />
          }
        >
          {tickets.map((ticket) => (
            <Card
              key={ticket._id}
              style={[styles.ticketCard, { backgroundColor: colors.background.primary }]}
            >
              <Pressable
                onPress={() => setSelectedTicket(ticket)}
                {...makeAccessibleButton(
                  `View ticket ${ticket.ticketNumber}`,
                  `Double tap to view details of ticket ${ticket.ticketNumber}`
                )}
              >
                <View style={styles.ticketHeader}>
                  <View style={styles.ticketInfo}>
                    <Text style={[styles.ticketNumber, { color: colors.text.primary }]} allowFontScaling={true}>
                      #{ticket.ticketNumber}
                    </Text>
                    <Text style={[styles.ticketSubject, { color: colors.text.primary }]} allowFontScaling={true}>
                      {ticket.subject}
                    </Text>
                    <Text style={[styles.ticketCategory, { color: colors.text.secondary }]} allowFontScaling={true}>
                      {ticket.category}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(ticket.status) + '20' },
                    ]}
                  >
                    <Text
                      style={[styles.statusText, { color: getStatusColor(ticket.status) }]}
                      allowFontScaling={true}
                    >
                      {ticket.status.toUpperCase().replace('_', ' ')}
                    </Text>
                  </View>
                </View>

                <View style={styles.ticketFooter}>
                  <View style={styles.priorityBadge}>
                    <View
                      style={[
                        styles.priorityDot,
                        { backgroundColor: getPriorityColor(ticket.priority) },
                      ]}
                    />
                    <Text style={[styles.priorityText, { color: colors.text.secondary }]} allowFontScaling={true}>
                      {ticket.priority.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={[styles.ticketDate, { color: colors.text.tertiary }]} allowFontScaling={true}>
                    {formatDate(ticket.createdAt)}
                  </Text>
                </View>
              </Pressable>
            </Card>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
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
  headerTitle: {
    ...typography.h4,
    flex: 1,
    textAlign: 'center',
  },
  createButton: {
    padding: spacing.xs,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    marginTop: spacing.md,
  },
  emptyCard: {
    margin: spacing.md,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.h5,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    ...typography.bodySmall,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  createTicketButton: {
    marginTop: spacing.sm,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
  ticketCard: {
    padding: spacing.md,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  ticketInfo: {
    flex: 1,
  },
  ticketNumber: {
    ...typography.caption,
    fontWeight: '600',
    marginBottom: spacing.xs / 2,
  },
  ticketSubject: {
    ...typography.h6,
    marginBottom: spacing.xs / 2,
  },
  ticketCategory: {
    ...typography.bodySmall,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '600',
  },
  ticketFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: borderRadius.full,
  },
  priorityText: {
    ...typography.caption,
  },
  ticketDate: {
    ...typography.caption,
  },
  ticketDetailCard: {
    padding: spacing.md,
  },
  ticketDescription: {
    ...typography.body,
    marginBottom: spacing.md,
    lineHeight: 22,
  },
  ticketMeta: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaLabel: {
    ...typography.bodySmall,
  },
  metaValue: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
  messagesCard: {
    padding: spacing.md,
  },
  messagesTitle: {
    ...typography.h6,
    marginBottom: spacing.md,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
  },
  messageSender: {
    ...typography.caption,
    fontWeight: '600',
    marginBottom: spacing.xs / 2,
  },
  messageText: {
    ...typography.body,
    marginBottom: spacing.xs,
  },
  messageTime: {
    ...typography.caption,
  },
});

