import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { spacing, typography, borderRadius } from '../../theme';
import { makeAccessibleButton, makeAccessibleInput } from '../../theme/accessibility';

interface FAQ {
  id: string;
  category: string;
  question: string;
  answer: string;
  helpful: number;
}

interface HelpCenterScreenProps {
  onBack: () => void;
  onContactSupport: () => void;
  onViewVideoTutorials?: () => void;
  onViewTickets?: () => void;
}

const FAQS: FAQ[] = [
  {
    id: '1',
    category: 'Getting Started',
    question: 'How do I start my first shift?',
    answer:
      'To start your shift, tap the "Start Shift" button on the dashboard. Make sure your profile is approved and you have location permissions enabled.',
    helpful: 245,
  },
  {
    id: '2',
    category: 'Orders',
    question: 'How do I accept an order?',
    answer:
      'When a new order is assigned, you\'ll see an acceptance screen with a 30-second timer. Tap "Accept Order" to confirm. You can also reject the order if unavailable.',
    helpful: 189,
  },
  {
    id: '3',
    category: 'Earnings',
    question: 'When will I receive my earnings?',
    answer:
      'Standard payouts are processed every week. You can also request instant payout (with 2% fee) which is credited within 30 minutes.',
    helpful: 312,
  },
  {
    id: '4',
    category: 'Delivery',
    question: 'What if customer is not available?',
    answer:
      'Call the customer using the masked calling feature. If they don\'t answer, wait for 10 minutes and try again. After 20 minutes, contact support.',
    helpful: 156,
  },
  {
    id: '5',
    category: 'Safety',
    question: 'How do I use the SOS feature?',
    answer:
      'The SOS button is available on the Incidents screen. Press it in case of emergency, and support will be alerted immediately with your location.',
    helpful: 98,
  },
  {
    id: '6',
    category: 'App Issues',
    question: 'What if the app is not working?',
    answer:
      'Try these steps: 1) Check internet connection, 2) Restart the app, 3) Update to latest version, 4) Clear app cache. If issue persists, contact support.',
    helpful: 134,
  },
];

export const HelpCenterScreen: React.FC<HelpCenterScreenProps> = ({
  onBack,
  onContactSupport,
  onViewVideoTutorials,
  onViewTickets,
}) => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filteredFAQs, setFilteredFAQs] = useState<FAQ[]>(FAQS);

  useEffect(() => {
    if (searchQuery) {
      const filtered = FAQS.filter(
        (faq) =>
          faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
          faq.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredFAQs(filtered);
    } else {
      setFilteredFAQs(FAQS);
    }
  }, [searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <View style={[styles.header, { backgroundColor: colors.background.primary, borderBottomColor: colors.border.light }]}>
        <Pressable
          onPress={onBack}
          {...makeAccessibleButton('Go back', 'Double tap to go back')}
        >
          <Icon name="chevron-left" size="md" color={colors.primary[600]} />
          <Text style={[styles.backButton, { color: colors.primary[600] }]} allowFontScaling={true}>Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]} allowFontScaling={true}>
          Help Center
        </Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={[styles.searchInput, { backgroundColor: colors.background.primary, color: colors.text.primary }]}
            placeholder="Search for help..."
            placeholderTextColor={colors.text.tertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            {...makeAccessibleInput('Search help', 'Enter keywords to search for help articles')}
          />
          <Icon name="target" size="md" color={colors.text.tertiary} style={styles.searchIcon} />
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Pressable
            style={[styles.quickActionButton, { backgroundColor: colors.primary[600] }]}
            onPress={onContactSupport}
            {...makeAccessibleButton('Chat with support', 'Double tap to start a live chat with support')}
          >
            <Icon name="message" size="md" color={colors.text.inverse} />
            <Text style={[styles.quickActionText, { color: colors.text.inverse }]} allowFontScaling={true}>Chat with Support</Text>
          </Pressable>
          {onViewVideoTutorials && (
            <Pressable
              style={[styles.quickActionButton, { backgroundColor: colors.info[600] }]}
              onPress={onViewVideoTutorials}
              {...makeAccessibleButton('View video tutorials', 'Double tap to view video tutorials')}
            >
              <Icon name="camera" size="md" color={colors.text.inverse} />
              <Text style={[styles.quickActionText, { color: colors.text.inverse }]} allowFontScaling={true}>Video Tutorials</Text>
            </Pressable>
          )}
          {onViewTickets && (
            <Pressable
              style={[styles.quickActionButton, { backgroundColor: colors.secondary[600] }]}
              onPress={onViewTickets}
              {...makeAccessibleButton('View support tickets', 'Double tap to view your support tickets')}
            >
              <Icon name="message" size="md" color={colors.text.inverse} />
              <Text style={[styles.quickActionText, { color: colors.text.inverse }]} allowFontScaling={true}>My Tickets</Text>
            </Pressable>
          )}
        </View>

        {/* FAQs by Category */}
        {filteredFAQs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
              No results found for "{searchQuery}"
            </Text>
          </View>
        ) : (
          <View style={styles.faqList}>
            {filteredFAQs.map((faq) => (
              <Card key={faq.id} style={styles.faqCard}>
                <Pressable
                  style={styles.faqHeader}
                  onPress={() => toggleExpand(faq.id)}
                  {...makeAccessibleButton(
                    faq.question,
                    `Double tap to ${expandedId === faq.id ? 'collapse' : 'expand'} this FAQ`
                  )}
                >
                  <View style={styles.faqHeaderContent}>
                    <Text style={[styles.category, { color: colors.primary[600] }]} allowFontScaling={true}>
                      {faq.category}
                    </Text>
                    <Text style={[styles.question, { color: colors.text.primary }]} allowFontScaling={true}>
                      {faq.question}
                    </Text>
                  </View>
                  <Icon
                    name={expandedId === faq.id ? "chevron-down" : "chevron-right"}
                    size="md"
                    color={colors.text.secondary}
                  />
                </Pressable>

                {expandedId === faq.id && (
                  <View style={styles.answerContainer}>
                    <Text style={[styles.answer, { color: colors.text.primary }]} allowFontScaling={true}>
                      {faq.answer}
                    </Text>
                    <View style={[styles.helpful, { borderTopColor: colors.border.light }]}>
                      <Text style={[styles.helpfulText, { color: colors.text.tertiary }]} allowFontScaling={true}>
                        {faq.helpful} people found this helpful
                      </Text>
                    </View>
                  </View>
                )}
              </Card>
            ))}
          </View>
        )}

        {/* Contact Support */}
        <Card style={[styles.contactCard, { backgroundColor: colors.info[50] }]}>
          <Text style={[styles.contactTitle, { color: colors.info[900] }]} allowFontScaling={true}>
            Still need help?
          </Text>
          <Text style={[styles.contactText, { color: colors.info[700] }]} allowFontScaling={true}>
            Our support team is available 24/7 to assist you
          </Text>
          <Button
            title="Contact Support"
            onPress={onContactSupport}
            variant="primary"
            style={styles.contactButton}
            accessibilityLabel="Contact support"
            accessibilityHint="Double tap to contact our support team"
          />
        </Card>
      </ScrollView>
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
    fontSize: 16,
    fontWeight: '600',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  searchContainer: {
    padding: 16,
    position: 'relative',
  },
  searchInput: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingRight: 44,
    borderRadius: 12,
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  searchIcon: {
    position: 'absolute',
    right: spacing.lg,
    top: spacing.lg + 2,
  },
  quickActions: {
    padding: spacing.md,
    paddingTop: 0,
    gap: spacing.sm,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  quickActionText: {
    ...typography.body,
    fontWeight: '600',
  },
  faqList: {
    padding: 16,
    paddingTop: 0,
  },
  faqCard: {
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  faqHeader: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'flex-start',
  },
  faqHeaderContent: {
    flex: 1,
  },
  category: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  question: {
    fontSize: 16,
    fontWeight: '600',
  },
  expandIcon: {
    fontSize: 24,
    marginLeft: 12,
  },
  answerContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  answer: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  helpful: {
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  helpfulText: {
    fontSize: 13,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  contactCard: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  contactTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  contactText: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 16,
  },
  contactButton: {
    marginTop: spacing.sm,
  },
});

