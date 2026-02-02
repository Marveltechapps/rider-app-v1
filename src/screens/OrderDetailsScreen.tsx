/**
 * Order Details Screen Component
 * Screen showing detailed order information matching Figma design exactly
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
import DispatchBayIcon from '../components/icons/DispatchBayIcon';
import HubStoreIcon from '../components/icons/HubStoreIcon';
import { Theme } from '../constants/Theme';
import orderDetailsStyles from '../styles/orderDetailsStyles';
import { scale } from '../utils/responsive';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
}

interface OrderDetailsScreenProps {
  orderId?: string;
  estimatedPayout?: string;
  pickupLocation?: string;
  pickupBay?: string;
  deliveryLocation?: string;
  distance?: string;
  time?: string;
  items?: string;
}

export default function OrderDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Extract params with proper type handling
  const orderId = Array.isArray(params.orderId) ? params.orderId[0] : params.orderId || 'ORD-9924';
  const estimatedPayout = Array.isArray(params.estimatedPayout) ? params.estimatedPayout[0] : params.estimatedPayout;
  const pickupLocation = Array.isArray(params.pickupLocation) ? params.pickupLocation[0] : params.pickupLocation || 'Koramangala Hub';
  const pickupBay = Array.isArray(params.pickupBay) ? params.pickupBay[0] : params.pickupBay;
  const deliveryLocation = Array.isArray(params.deliveryLocation) ? params.deliveryLocation[0] : params.deliveryLocation;
  const distance = Array.isArray(params.distance) ? params.distance[0] : params.distance;
  const time = Array.isArray(params.time) ? params.time[0] : params.time;
  const items = Array.isArray(params.items) ? params.items[0] : params.items;

  const [etaMinutes] = useState(5);
  const isMountedRef = useRef(true);
  const scrollViewRef = useRef<ScrollView>(null);

  // Log params for debugging
  useEffect(() => {
    console.log('OrderDetailsScreen - Received params:', params);
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, [params]);

  // Mock order items - replace with actual data from API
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

  const totalItems = items ? parseInt(items, 10) : orderItems.reduce((sum, item) => sum + item.quantity, 0);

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
      // Navigate to verify hub items screen
      console.log('Swipe to reach hub accepted, navigating to verify hub items');
      router.push({
        pathname: '/verify-hub-items',
        params: {
          pickupBay: pickupBay || 'Dispatch Bay A-12',
          orderId: orderId,
        },
      });
    } catch (error) {
      console.error('Error navigating after swipe accept:', error);
    }
  }, [router, pickupBay, orderId]);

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
    <View style={orderDetailsStyles.orderItem}>
      <Text variant="bodySm" color={Theme.colors.textDark} style={orderDetailsStyles.orderItemName}>
        {item.name}
      </Text>
      <Text variant="bodySm" color={Theme.colors.textGrey} style={orderDetailsStyles.orderItemQuantity}>
        x{item.quantity}
      </Text>
    </View>
  );

  // Render dashed line between markers
  const renderDashedLine = () => {
    const dashCount = 8;
    const dashHeight = 3;
    const dashGap = 3;
    const totalHeight = dashCount * (dashHeight + dashGap);

    return (
      <View style={orderDetailsStyles.routeLine}>
        {Array.from({ length: dashCount }).map((_, index) => (
          <View
            key={index}
            style={{
              width: '100%',
              height: dashHeight,
              backgroundColor: Theme.colors.primaryMedium,
              marginBottom: index < dashCount - 1 ? dashGap : 0,
              opacity: 0.5,
            }}
          />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={orderDetailsStyles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={orderDetailsStyles.header}>
        <TouchableOpacity
          style={orderDetailsStyles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <BackArrowIcon size={scale(17.5)} color={Theme.colors.textDark} />
        </TouchableOpacity>
      </View>

      {/* Map Area */}
      <View style={orderDetailsStyles.mapContainer}>
        <Image
          source={require('../assets/acceptedOrder/bg-map.png')}
          style={orderDetailsStyles.mapImage}
          resizeMode="cover"
        />
        
        {/* Map Overlays */}
        <View style={orderDetailsStyles.mapOverlay}>
          {/* Hub Marker */}
          <View style={orderDetailsStyles.hubMarker}>
            <Image
              source={require('../assets/acceptedOrder/marker-hub.png')}
              style={orderDetailsStyles.hubMarkerImage}
              resizeMode="contain"
            />
          </View>

          {/* Rider Marker with "You are here" label */}
          <View style={orderDetailsStyles.riderMarker}>
            <View style={orderDetailsStyles.riderMarkerPulse} />
            <View style={orderDetailsStyles.riderMarkerLabel}>
              <Text variant="caption" color={Theme.colors.white} style={orderDetailsStyles.riderMarkerText}>
                You are here
              </Text>
            </View>
            <Image
              source={require('../assets/acceptedOrder/marker-rider.png')}
              style={orderDetailsStyles.riderMarkerImage}
              resizeMode="contain"
            />
          </View>

          {/* Dashed Route Line */}
          {renderDashedLine()}

          {/* Location Icon Button */}
          <TouchableOpacity 
            style={orderDetailsStyles.locationButton} 
            activeOpacity={0.8}
            onPress={handleLocationButton}
          >
            <Image
              source={require('../assets/acceptedOrder/icon-location.png')}
              style={orderDetailsStyles.locationButtonImage}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* ETA Badge */}
          <View style={orderDetailsStyles.etaBadge}>
            <Text variant="caption" color={Theme.colors.textGrey} style={orderDetailsStyles.etaLabel}>
              ETA
            </Text>
            <Text variant="body" color={Theme.colors.textDark} style={orderDetailsStyles.etaTime}>
              {etaMinutes} mins
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom Sheet */}
      <View style={orderDetailsStyles.bottomSheet}>
        {/* Handle */}
        <View style={orderDetailsStyles.sheetHandle}>
          <Image
            source={require('../assets/acceptedOrder/handle-sheet.png')}
            style={orderDetailsStyles.sheetHandleImage}
            resizeMode="contain"
          />
        </View>

        <ScrollView
          ref={scrollViewRef}
          style={orderDetailsStyles.sheetContent}
          contentContainerStyle={orderDetailsStyles.sheetContentContainer}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          bounces={false}
          scrollEventThrottle={16}
          scrollEnabled={true}
        >
          {/* Hub Info Section - Matching Figma exactly */}
          <View style={orderDetailsStyles.hubInfoSection}>
            {/* Hub Icon Container */}
            <TouchableOpacity 
              style={orderDetailsStyles.hubIconContainer}
              activeOpacity={0.8}
              onPress={() => {
                if (!isMountedRef.current) return;
                console.log('Hub icon pressed');
              }}
            >
              <HubStoreIcon
                size={scale(24.5)}
                color={Theme.colors.primaryMedium}
              />
            </TouchableOpacity>
            
            {/* Hub Info Text Section */}
            <View style={orderDetailsStyles.hubInfo}>
              <Text variant="h3" color="#101828" style={orderDetailsStyles.hubName}>
                Dark Store - {pickupLocation}
              </Text>
              <Text variant="bodySm" color="#6A7282" style={orderDetailsStyles.hubAddress}>
                Building 4, Industrial Area, Zone B
              </Text>
              {pickupBay && (
                <View style={orderDetailsStyles.dispatchBayBadge}>
                  <DispatchBayIcon
                    size={scale(14)}
                    color={Theme.colors.primaryMedium}
                  />
                  <Text variant="bodySm" color="#32C96A" style={orderDetailsStyles.dispatchBayText}>
                    {pickupBay}
                  </Text>
                </View>
              )}
            </View>
            
            {/* Call Button */}
            <TouchableOpacity 
              style={orderDetailsStyles.callButton} 
              activeOpacity={0.8}
              onPress={() => handleCall('+1234567890')}
            >
              <CallIcon
                size={scale(16)}
                color={Theme.colors.white}
              />
            </TouchableOpacity>
          </View>

          {/* Order ID Section */}
          <View style={orderDetailsStyles.orderIdSection}>
            <Text variant="caption" color={Theme.colors.textGrey} style={orderDetailsStyles.orderIdLabel}>
              Order ID
            </Text>
            <Text variant="body" color={Theme.colors.textDark} style={orderDetailsStyles.orderIdValue}>
              {orderId}
            </Text>
          </View>

          {/* Items Section */}
          <View style={orderDetailsStyles.itemsSection}>
            <Text variant="bodySm" color={Theme.colors.textGrey} style={orderDetailsStyles.itemsTitle}>
              Items to Pick ({totalItems})
            </Text>
            <FlatList
              data={orderItems}
              renderItem={renderOrderItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={orderDetailsStyles.orderItemSeparator} />}
            />
          </View>
        </ScrollView>
      </View>

      {/* Bottom Swipe Button - Sticky */}
      <View style={orderDetailsStyles.bottomButtonContainer}>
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
