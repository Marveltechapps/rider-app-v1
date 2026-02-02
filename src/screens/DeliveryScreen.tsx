/**
 * Delivery Screen Component
 * Screen showing delivery information and route to customer
 * Matches Figma design exactly
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Linking,
  TouchableOpacity,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import SwipeToAccept from '../components/SwipeToAccept';
import Text from '../components/common/Text';
import BackArrowIcon from '../components/icons/BackArrowIcon';
import CallIcon from '../components/icons/CallIcon';
import CustomerAvatarIcon from '../components/icons/CustomerAvatarIcon';
import ItemsBadgeIcon from '../components/icons/ItemsBadgeIcon';
import { Theme } from '../constants/Theme';
import deliveryScreenStyles from '../styles/deliveryScreenStyles';
import { scale, verticalScale } from '../utils/responsive';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
}

interface DeliveryScreenProps {
  orderId?: string;
  customerName?: string;
  customerAddress?: string;
  estimatedPayout?: string;
  items?: string;
}

const ORDER_ITEMS: OrderItem[] = [
  { id: '1', name: 'Amul Milk 1L', quantity: 2 },
  { id: '2', name: 'Bread - White', quantity: 1 },
  { id: '3', name: 'Eggs - 6pcs', quantity: 1 },
  { id: '4', name: 'Tomatoes 500g', quantity: 1 },
  { id: '5', name: 'Onions 1kg', quantity: 1 },
  { id: '6', name: 'Rice 5kg', quantity: 1 },
  { id: '7', name: 'Cooking Oil 1L', quantity: 1 },
  { id: '8', name: 'Sugar 1kg', quantity: 1 },
];

export default function DeliveryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<DeliveryScreenProps>();
  const isMountedRef = useRef(true);
  const scrollViewRef = useRef<ScrollView>(null);

  // Extract params with proper type handling
  const orderId = Array.isArray(params.orderId) ? params.orderId[0] : params.orderId || 'ORD240001';
  const customerName = Array.isArray(params.customerName) ? params.customerName[0] : params.customerName || 'Rajesh Kumar';
  const customerAddress = Array.isArray(params.customerAddress) ? params.customerAddress[0] : params.customerAddress || 'Plot 42, HSR Layout Sector 2, Near Park, Bangalore - 560102';
  const estimatedPayout = Array.isArray(params.estimatedPayout) ? params.estimatedPayout[0] : params.estimatedPayout || '289';
  const items = Array.isArray(params.items) ? params.items[0] : params.items;

  const [etaMinutes] = useState(10);
  const totalItems = items ? parseInt(items, 10) : ORDER_ITEMS.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    isMountedRef.current = true;
    console.log('DeliveryScreen - Received params:', params);
    return () => {
      isMountedRef.current = false;
    };
  }, [params]);

  const handleBack = useCallback(() => {
    if (!isMountedRef.current) return;
    try {
      router.back();
    } catch (error) {
      console.error('Error handling back press:', error);
    }
  }, [router]);

  const handleCall = useCallback(async (phoneNumber: string) => {
    if (!isMountedRef.current) return;
    try {
      const url = `tel:${phoneNumber}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen && isMountedRef.current) {
        await Linking.openURL(url);
      }
    } catch (error) {
      console.error('Error opening phone dialer:', error);
    }
  }, []);

  const handleSwipeAccepted = useCallback(() => {
    if (!isMountedRef.current) return;
    try {
      // Navigate to handover order screen
      console.log('Swipe to arrive accepted, navigating to handover order screen');
      router.push({
        pathname: '/handover-order',
        params: {
          orderId: orderId,
          customerName: customerName,
          customerPhone: '+91 ***** *****',
          customerAddress: customerAddress,
          estimatedPayout: estimatedPayout,
          items: totalItems.toString(),
        },
      });
    } catch (error) {
      console.error('Error navigating after swipe accept:', error);
    }
  }, [router, orderId, customerName, customerAddress, estimatedPayout, totalItems]);

  const handleLocationButton = useCallback(() => {
    if (!isMountedRef.current) return;
    try {
      console.log('Location button pressed');
      // TODO: Open map or location settings
    } catch (error) {
      console.error('Error handling location button:', error);
    }
  }, []);

  const renderOrderItem = ({ item }: { item: OrderItem }) => (
    <View style={deliveryScreenStyles.orderItem}>
      <Text variant="bodySm" color="#101828" style={deliveryScreenStyles.orderItemName}>
        {item.name}
      </Text>
      <Text variant="bodySm" color="#6A7282" style={deliveryScreenStyles.orderItemQuantity}>
        x{item.quantity}
      </Text>
    </View>
  );

  // Render dashed route line
  const renderDashedLine = () => {
    const dashCount = 20;
    const dashHeight = 10;
    const dashGap = 10;

    return (
      <View style={deliveryScreenStyles.routeLine}>
        {Array.from({ length: dashCount }).map((_, index) => (
          <View
            key={index}
            style={{
              width: '100%',
              height: dashHeight,
              backgroundColor: '#32C96A',
              marginBottom: index < dashCount - 1 ? dashGap : 0,
            }}
          />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={deliveryScreenStyles.container} edges={['top', 'bottom']}>
      {/* Map Area */}
      <View style={deliveryScreenStyles.mapContainer}>
        <Image
          source={require('../assets/acceptedOrder/bg-map.png')}
          style={deliveryScreenStyles.mapImage}
          resizeMode="cover"
        />
        
        {/* Map Overlays */}
        <View style={deliveryScreenStyles.mapOverlay}>
          {/* Hub Marker */}
          <View style={deliveryScreenStyles.hubMarker}>
            <Image
              source={require('../assets/acceptedOrder/marker-hub.png')}
              style={deliveryScreenStyles.hubMarkerImage}
              resizeMode="contain"
            />
          </View>

          {/* Dashed Route Line */}
          {renderDashedLine()}

          {/* Rider Marker with "You are here" label */}
          <View style={deliveryScreenStyles.riderMarker}>
            <View style={deliveryScreenStyles.riderMarkerPulse} />
            <View style={deliveryScreenStyles.riderMarkerLabel}>
              <Text variant="caption" color={Theme.colors.white} style={deliveryScreenStyles.riderMarkerText}>
                You are here
              </Text>
            </View>
            <Image
              source={require('../assets/acceptedOrder/marker-rider.png')}
              style={deliveryScreenStyles.riderMarkerImage}
              resizeMode="contain"
            />
          </View>

          {/* Location Icon Button */}
          <TouchableOpacity 
            style={deliveryScreenStyles.locationButton} 
            activeOpacity={0.8}
            onPress={handleLocationButton}
          >
            <BackArrowIcon size={scale(17.5)} color="#101828" />
          </TouchableOpacity>

          {/* ETA Badge */}
          <View style={deliveryScreenStyles.etaBadge}>
            <Text variant="caption" color="#6A7282" style={deliveryScreenStyles.etaLabel}>
              ETA
            </Text>
            <Text variant="body" color="#101828" style={deliveryScreenStyles.etaTime}>
              {etaMinutes} mins
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom Sheet */}
      <View style={deliveryScreenStyles.bottomSheet}>
        {/* Handle */}
        <View style={deliveryScreenStyles.sheetHandle}>
          <Image
            source={require('../assets/acceptedOrder/handle-sheet.png')}
            style={deliveryScreenStyles.sheetHandleImage}
            resizeMode="contain"
          />
        </View>

        <ScrollView
          ref={scrollViewRef}
          style={deliveryScreenStyles.sheetContent}
          contentContainerStyle={deliveryScreenStyles.sheetContentContainer}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          bounces={false}
          scrollEventThrottle={16}
          scrollEnabled={true}
        >
          {/* Customer Info Section */}
          <View style={deliveryScreenStyles.customerInfoSection}>
            <View style={deliveryScreenStyles.customerAvatarContainer}>
              <CustomerAvatarIcon
                size={scale(24.5)}
                color={Theme.colors.primaryMedium}
              />
            </View>
            <View style={deliveryScreenStyles.customerInfo}>
              <Text variant="h3" color="#101828" style={deliveryScreenStyles.customerName}>
                {customerName}
              </Text>
              <Text variant="bodySm" color="#6A7282" style={deliveryScreenStyles.customerAddress}>
                {customerAddress}
              </Text>
              <View style={deliveryScreenStyles.itemsBadge}>
                <ItemsBadgeIcon
                  size={scale(14)}
                  color="#6A7282"
                />
                <Text variant="bodySm" color="#6A7282" style={deliveryScreenStyles.itemsBadgeText}>
                  {totalItems} items
                </Text>
              </View>
            </View>
            <TouchableOpacity 
              style={deliveryScreenStyles.callButton} 
              activeOpacity={0.8}
              onPress={() => handleCall('+1234567890')}
            >
              <CallIcon
                size={scale(17.5)}
                color={Theme.colors.white}
              />
            </TouchableOpacity>
          </View>

          {/* Order ID & Amount Cards */}
          <View style={deliveryScreenStyles.orderInfoCards}>
            <View style={deliveryScreenStyles.orderInfoCard}>
              <Text variant="caption" color="#6B7280" style={deliveryScreenStyles.orderInfoLabel}>
                Order ID
              </Text>
              <Text variant="bodySm" color="#101828" style={deliveryScreenStyles.orderInfoValue}>
                {orderId}
              </Text>
            </View>
            <View style={deliveryScreenStyles.orderInfoCard}>
              <Text variant="caption" color="#6B7280" style={deliveryScreenStyles.orderInfoLabel}>
                Amount
              </Text>
              <Text variant="bodySm" color="#101828" style={deliveryScreenStyles.orderInfoValueBold}>
                ₹{estimatedPayout}
              </Text>
            </View>
          </View>

          {/* Items Section */}
          <View style={deliveryScreenStyles.itemsSection}>
            <Text variant="bodySm" color="#6A7282" style={deliveryScreenStyles.itemsTitle}>
              Order Items
            </Text>
            <FlatList
              data={ORDER_ITEMS}
              renderItem={renderOrderItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={deliveryScreenStyles.orderItemSeparator} />}
            />
          </View>
        </ScrollView>
      </View>

      {/* Bottom Swipe Button - Sticky */}
      <View style={deliveryScreenStyles.bottomButtonContainer}>
        <SwipeToAccept
          label="Swipe to Arrive"
          onAccepted={handleSwipeAccepted}
          threshold={0.8}
          simultaneousHandlers={scrollViewRef ? [scrollViewRef] : undefined}
        />
      </View>
    </SafeAreaView>
  );
}

