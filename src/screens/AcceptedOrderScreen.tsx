/**
 * Accepted Order Screen Component
 * Screen shown after rider accepts an order
 */

import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Linking,
  TouchableOpacity,
  View
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import SwipeToAccept from '../components/SwipeToAccept';
import Text from '../components/common/Text';
import BackIconSmall from '../components/icons/BackIconSmall';
import { Theme } from '../constants/Theme';
import acceptedOrderStyles from '../styles/acceptedOrderStyles';
import { scale } from '../utils/responsive';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
}

interface AcceptedOrderScreenProps {
  orderId?: string;
  estimatedPayout?: string;
  pickupLocation?: string;
  pickupBay?: string;
  deliveryLocation?: string;
  distance?: string;
  time?: string;
  items?: string;
}

export default function AcceptedOrderScreen({
  orderId = 'ORD240001',
  estimatedPayout,
  pickupLocation = 'Koramangala Hub',
  pickupBay = 'Dispatch Bay A-12',
  deliveryLocation,
  distance,
  time,
  items,
}: AcceptedOrderScreenProps) {
  const router = useRouter();
  const [etaMinutes] = useState(5);

  // Log received params for debugging
  useEffect(() => {
    console.log('AcceptedOrderScreen - Received params:', {
      orderId,
      estimatedPayout,
      pickupLocation,
      pickupBay,
      deliveryLocation,
      distance,
      time,
      items,
    });
  }, [orderId, estimatedPayout, pickupLocation, pickupBay, deliveryLocation, distance, time, items]);

  const orderItems: OrderItem[] = [
    { id: '1', name: 'Amul Milk 1L', quantity: 2 },
    { id: '2', name: 'Bread - White', quantity: 1 },
    { id: '3', name: 'Eggs - 6pcs', quantity: 1 },
    { id: '4', name: 'Tomatoes 500g', quantity: 1 },
    { id: '5', name: 'Onions 1kg', quantity: 1 },
    { id: '6', name: 'Rice 5kg', quantity: 1 },
    { id: '7', name: 'Cooking Oil 1L', quantity: 1 },
    { id: '8', name: 'Sugar 1kg', quantity: 1 },
  ];

  const totalItems = orderItems.reduce((sum, item) => sum + item.quantity, 0);
  const isMountedRef = useRef(true);
  const scrollViewRef = useRef<ScrollView>(null);

  // Ensure component is mounted
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Handle swipe accepted - navigate to next screen
  const handleSwipeAccepted = useCallback(() => {
    if (!isMountedRef.current) {
      return;
    }

    try {
      // Navigate to next screen (e.g., order details or map navigation)
      // For now, we'll just log - replace with actual navigation
      console.log('Order accepted, navigating to next screen');
      // Example: router.push('/order-details', { orderId });
      // Or: router.navigate('AcceptedOrderDetails', { orderId });
    } catch (error) {
      console.error('Error navigating after swipe accept:', error);
    }
  }, []);

  // Handle back button press
  const handleBackPress = useCallback(() => {
    if (!isMountedRef.current) {
      return;
    }

    try {
      router.back();
    } catch (error) {
      console.error('Error handling back press:', error);
    }
  }, [router]);

  const renderOrderItem = ({ item }: { item: OrderItem }) => (
    <View style={acceptedOrderStyles.orderItem}>
      <Text variant="bodySm" color={Theme.colors.textDark} style={acceptedOrderStyles.orderItemName}>
        {item.name}
      </Text>
      <Text variant="bodySm" color={Theme.colors.textGrey} style={acceptedOrderStyles.orderItemQuantity}>
        x{item.quantity}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={acceptedOrderStyles.container} edges={['top', 'bottom']}>
      {/* Map Area */}
      <View style={acceptedOrderStyles.mapContainer}>
        <Image
          source={require('../assets/acceptedOrder/bg-map.png')}
          style={acceptedOrderStyles.mapImage}
          resizeMode="cover"
        />
        
        {/* Map Overlays */}
        <View style={acceptedOrderStyles.mapOverlay}>
          {/* Back Button - 24x24px on top */}
          <TouchableOpacity
            style={acceptedOrderStyles.topBackButton}
            onPress={handleBackPress}
            activeOpacity={0.7}
          >
            <BackIconSmall size={scale(24)} color={Theme.colors.textDark} />
          </TouchableOpacity>
          {/* Hub Marker */}
          <View style={acceptedOrderStyles.hubMarker}>
            <Image
              source={require('../assets/acceptedOrder/marker-hub.png')}
              style={acceptedOrderStyles.hubMarkerImage}
              resizeMode="contain"
            />
          </View>

          {/* Rider Marker with "You are here" label */}
          <View style={acceptedOrderStyles.riderMarker}>
            <View style={acceptedOrderStyles.riderMarkerPulse} />
            <View style={acceptedOrderStyles.riderMarkerLabel}>
              <Text variant="caption" color={Theme.colors.white} style={acceptedOrderStyles.riderMarkerText}>
                You are here
              </Text>
            </View>
            <Image
              source={require('../assets/acceptedOrder/marker-rider.png')}
              style={acceptedOrderStyles.riderMarkerImage}
              resizeMode="contain"
            />
          </View>

          {/* Location Icon Button */}
          <TouchableOpacity 
            style={acceptedOrderStyles.locationButton} 
            activeOpacity={0.8}
            onPress={() => {
              if (!isMountedRef.current) return;
              try {
                // Handle location button press
                console.log('Location button pressed');
                // TODO: Open map or location settings
              } catch (error) {
                console.error('Error handling location button:', error);
              }
            }}
          >
            <Image
              source={require('../assets/acceptedOrder/icon-location.png')}
              style={acceptedOrderStyles.locationButtonImage}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* ETA Badge */}
          <View style={acceptedOrderStyles.etaBadge}>
            <Text variant="caption" color={Theme.colors.textGrey} style={acceptedOrderStyles.etaLabel}>
              ETA
            </Text>
            <Text variant="body" color={Theme.colors.textDark} style={acceptedOrderStyles.etaTime}>
              {etaMinutes} mins
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom Sheet */}
      <View style={acceptedOrderStyles.bottomSheet}>
        {/* Handle */}
        <View style={acceptedOrderStyles.sheetHandle}>
          <Image
            source={require('../assets/acceptedOrder/handle-sheet.png')}
            style={acceptedOrderStyles.sheetHandleImage}
            resizeMode="contain"
          />
        </View>

        <ScrollView
          ref={scrollViewRef}
          style={acceptedOrderStyles.sheetContent}
          contentContainerStyle={acceptedOrderStyles.sheetContentContainer}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          bounces={false}
          scrollEventThrottle={16}
          scrollEnabled={true}
          waitFor={[]}
          simultaneousHandlers={[]}
        >
          {/* Hub Info Section */}
          <View style={acceptedOrderStyles.hubInfoSection}>
            <TouchableOpacity 
              style={acceptedOrderStyles.hubIconContainer}
              activeOpacity={0.8}
              onPress={() => {
                if (!isMountedRef.current) return;
                try {
                  // Handle hub icon press
                  console.log('Hub icon pressed');
                  // TODO: Show hub details or navigate to hub info
                } catch (error) {
                  console.error('Error handling hub icon:', error);
                }
              }}
            >
              <Image
                source={require('../assets/acceptedOrder/icon-dispatch-bay.png')}
                style={acceptedOrderStyles.hubIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <View style={acceptedOrderStyles.hubInfo}>
              <Text variant="h3" color={Theme.colors.textDark} style={acceptedOrderStyles.hubName}>
                Dark Store - {pickupLocation}
              </Text>
              <Text variant="bodySm" color={Theme.colors.textGrey} style={acceptedOrderStyles.hubAddress}>
                Building 4, Industrial Area, Zone B
              </Text>
              {pickupBay && (
                <View style={acceptedOrderStyles.dispatchBayBadge}>
                  <Image
                    source={require('../assets/acceptedOrder/icon-dispatch-bay.png')}
                    style={acceptedOrderStyles.dispatchBayIcon}
                    resizeMode="contain"
                  />
                  <Text variant="bodySm" color={Theme.colors.primaryMedium} style={acceptedOrderStyles.dispatchBayText}>
                    {pickupBay}
                  </Text>
                </View>
              )}
              {deliveryLocation && (
                <View style={{ marginTop: 8 }}>
                  <Text variant="caption" color={Theme.colors.textGrey} style={{ marginBottom: 4 }}>
                    DELIVERY
                  </Text>
                  <Text variant="bodySm" color={Theme.colors.textDark} style={{ fontWeight: '700' }}>
                    {deliveryLocation}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity 
              style={acceptedOrderStyles.callButton} 
              activeOpacity={0.8}
              onPress={async () => {
                if (!isMountedRef.current) return;
                try {
                  // Handle call button press
                  console.log('Call button pressed');
                  // TODO: Replace with actual hub phone number
                  const hubPhoneNumber = '+1234567890';
                  const url = `tel:${hubPhoneNumber}`;
                  const canOpen = await Linking.canOpenURL(url);
                  if (canOpen && isMountedRef.current) {
                    await Linking.openURL(url);
                  }
                } catch (error) {
                  console.error('Error handling call button:', error);
                }
              }}
            >
              <Image
                source={require('../assets/acceptedOrder/icon-call.png')}
                style={acceptedOrderStyles.callButtonImage}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          {/* Order ID Section */}
          <View style={acceptedOrderStyles.orderIdSection}>
            <Text variant="caption" color={Theme.colors.textGrey} style={acceptedOrderStyles.orderIdLabel}>
              Order ID
            </Text>
            <Text variant="body" color={Theme.colors.textDark} style={acceptedOrderStyles.orderIdValue}>
              {orderId}
            </Text>
            {estimatedPayout && (
              <View style={{ marginTop: 8 }}>
                <Text variant="caption" color={Theme.colors.textGrey} style={acceptedOrderStyles.orderIdLabel}>
                  Estimated Payout
                </Text>
                <Text variant="body" color={Theme.colors.primaryMedium} style={{ ...acceptedOrderStyles.orderIdValue, fontWeight: '700' }}>
                  ₹{estimatedPayout}
                </Text>
              </View>
            )}
            {distance && time && (
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
                {distance && (
                  <View>
                    <Text variant="caption" color={Theme.colors.textGrey}>Distance</Text>
                    <Text variant="bodySm" color={Theme.colors.textDark} style={{ fontWeight: '600' }}>
                      {distance}
                    </Text>
                  </View>
                )}
                {time && (
                  <View>
                    <Text variant="caption" color={Theme.colors.textGrey}>Time</Text>
                    <Text variant="bodySm" color={Theme.colors.textDark} style={{ fontWeight: '600' }}>
                      {time}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Items Section */}
          <View style={acceptedOrderStyles.itemsSection}>
            <Text variant="bodySm" color={Theme.colors.textGrey} style={acceptedOrderStyles.itemsTitle}>
              Items to Pick ({items ? parseInt(items, 10) : totalItems})
            </Text>
            <FlatList
              data={orderItems}
              renderItem={renderOrderItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={acceptedOrderStyles.orderItemSeparator} />}
            />
          </View>
        </ScrollView>
      </View>

      {/* Bottom Swipe Button */}
      <View style={acceptedOrderStyles.bottomButtonContainer}>
        <SwipeToAccept
          label="Swipe to Reach Hub"
          onAccepted={handleSwipeAccepted}
          threshold={0.8}
          simultaneousHandlers={scrollViewRef ? [scrollViewRef] : undefined}
        />
      </View>
    </SafeAreaView>
  );
}

