/**
 * Search Location Screen Component
 * City selection screen matching Figma design
 * 
 * @component
 * @example
 * <SearchLocationScreen />
 */

import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Text from '../components/common/Text';
import LocationIcon from '../components/icons/LocationIcon';
import SearchIcon from '../components/icons/SearchIcon';
import Header from '../components/layout/Header';
import { Theme } from '../constants/Theme';
import { scale, verticalScale } from '../utils/responsive';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface City {
  id: string;
  name: string;
  state: string;
}

const POPULAR_CITIES = [
  { id: 'bangalore', name: 'Bangalore', state: 'Karnataka' },
  { id: 'delhi', name: 'Delhi NCR', state: 'Delhi' },
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra' },
];

const ALL_CITIES: City[] = [
  { id: 'bangalore', name: 'Bangalore', state: 'Karnataka' },
  { id: 'delhi', name: 'Delhi NCR', state: 'Delhi' },
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra' },
  { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana' },
  { id: 'chennai', name: 'Chennai', state: 'Tamil Nadu' },
  { id: 'pune', name: 'Pune', state: 'Maharashtra' },
];

export default function SearchLocationScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<City | null>(null);

  const filteredCities = useMemo(() => {
    if (!searchQuery.trim()) {
      return ALL_CITIES;
    }
    const query = searchQuery.toLowerCase();
    return ALL_CITIES.filter(
      (city) =>
        city.name.toLowerCase().includes(query) ||
        city.state.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const handleCitySelect = (city: City) => {
    setSelectedCity(city);
  };

  const handlePopularCitySelect = (cityName: string) => {
    const city = ALL_CITIES.find((c) => c.name === cityName);
    if (city) {
      setSelectedCity(city);
    }
  };

  const handleDetectLocation = () => {
    // TODO: Implement location detection
    console.log('Detecting location...');
    // Example: Get user's current location and find nearest city
  };

  const handleContinue = () => {
    if (selectedCity) {
      // Navigate to Select Hub screen with selected city
      router.replace({
        pathname: '/select-hub',
        params: { cityId: selectedCity.id, cityName: selectedCity.name },
      });
    }
  };

  const renderCityItem = ({ item, index }: { item: City; index: number }) => {
    const isSelected = selectedCity?.id === item.id;
    const isLastItem = index === filteredCities.length - 1;
    return (
      <TouchableOpacity
        style={[
          styles.cityItem,
          isLastItem && styles.cityItemLast,
        ]}
        onPress={() => handleCitySelect(item)}
        activeOpacity={0.7}
      >
        <View style={styles.cityItemContent}>
          <View style={styles.cityIconContainer}>
            <View style={[styles.cityIcon, isSelected && styles.cityIconSelected]}>
              <LocationIcon size={scale(14)} color="#6B7280" />
            </View>
          </View>
          <View style={styles.cityInfo}>
            <Text style={styles.cityName}>
              {item.name}
            </Text>
            <Text style={styles.cityState}>
              {item.state}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.mainContainer}>
        {/* Header */}
        <Header
          title="Select City"
          subtitle="Choose the city where you want to deliver"
        />

        {/* Scrollable Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Search and Location Section */}
            <View style={styles.searchSection}>
              {/* Search Input Container */}
              <View style={styles.searchInputWrapper}>
                <View style={styles.searchInputContainer}>
                  <SearchIcon size={scale(17.5)} color="#6B7280" />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search city"
                    placeholderTextColor="#717182"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                  />
                </View>
              </View>

              {/* Detect Location Button */}
              <TouchableOpacity
                style={styles.detectLocationButton}
                onPress={handleDetectLocation}
                activeOpacity={0.7}
              >
                <LocationIcon size={scale(18)} color="#32C96A" />
                <Text style={styles.detectLocationText}>
                  Detect my location
                </Text>
              </TouchableOpacity>
            </View>

            {/* Popular Cities Section */}
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <Text style={styles.sectionTitle}>
                  POPULAR CITIES
                </Text>
              </View>
              <View style={styles.popularCitiesContainer}>
                {POPULAR_CITIES.map((city) => {
                  // Different horizontal padding per city as per Figma
                  const horizontalPadding = 
                    city.name === 'Bangalore' ? scale(24) :
                    city.name === 'Delhi NCR' ? scale(23) :
                    scale(31); // Mumbai
                  
                  return (
                    <TouchableOpacity
                      key={city.id}
                      style={[
                        styles.popularCityChip,
                        { paddingHorizontal: horizontalPadding },
                      ]}
                      onPress={() => handlePopularCitySelect(city.name)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.popularCityText}>
                        {city.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* All Cities Section */}
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <Text style={styles.sectionTitle}>
                  ALL CITIES
                </Text>
              </View>
              <View style={styles.allCitiesContainer}>
                <FlatList
                  data={filteredCities}
                  renderItem={({ item, index }) =>
                    // Ensure each row is exactly 64px high per Figma
                    <View style={{ height: scale(68), justifyContent: 'center' }}>
                      {renderCityItem({ item, index })}
                    </View>
                  }
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  getItemLayout={(_, index) => ({
                    length: scale(68),
                    offset: scale(68) * index,
                    index,
                  })}
                />
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Section */}
        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={[
              styles.continueButton,
              !selectedCity && styles.continueButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!selectedCity}
            activeOpacity={0.7}
          >
            <Text
              variant="loginButton"
              color={!selectedCity ? '#6B7280' : Theme.colors.white}
              style={styles.continueButtonText}
            >
              Continue
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB', // Exact Figma background
  },
  mainContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(21),
  },
  content: {
    width: '100%',
    maxWidth: scale(360),
    alignSelf: 'center',
    gap: verticalScale(20),
  },
  searchSection: {
    flexDirection: 'column',
    gap: verticalScale(0), // Exact Figma gap between search and detect button
    width: '100%',
  },
  searchInputWrapper: {
    width: '100%',
    paddingVertical: verticalScale(12), // Exact Figma padding
    alignItems: 'center',
  },
  searchInputContainer: {
    width: '100%',
    maxWidth: scale(360), // Exact Figma max width
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: '#E5E7EB', // Exact Figma border color
    borderRadius: scale(8),
    paddingHorizontal: scale(10.5),
    paddingVertical: scale(2),
    height: scale(42),
  },
  searchInput: {
    flex: 1,
    fontSize: scale(12.25),
    fontFamily: Theme.typography.loginInput.fontFamily,
    lineHeight: scale(14.1), // 12.25 * 1.14990234375
    color: Theme.colors.textDark,
  },
  detectLocationButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: scale(8),
    paddingLeft: scale(12),
    paddingRight: scale(12),
    height: scale(42),
    alignSelf: 'stretch',
  },
  detectLocationText: {
    color: '#32C96A', // Exact Figma green
    fontSize: scale(14),
    lineHeight: scale(21), // 14 * 1.5
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '400',
    textAlign: 'center',
  },
  section: {
    gap: verticalScale(8), // Exact Figma gap for All Cities section
    width: '100%',
  },
  sectionTitleContainer: {
    height: scale(17.5), // Exact Figma height for section title
    justifyContent: 'center',
    alignItems: 'flex-start',
    width: '100%',
  },
  sectionTitle: {
    letterSpacing: scale(0.625), // 5% of 12.25
    textTransform: 'uppercase',
    fontSize: scale(12.25), // Exact Figma fontSize
    lineHeight: scale(17.5), // 12.25 * 1.4285714285714286
    color: '#6A7282', // Exact Figma color
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '400',
  },
  popularCitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8), // UI standard spacing
    width: '100%',
  },
  popularCityChip: {
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: scale(12.75),
    paddingVertical: scale(8), // UI standard padding
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: scale(44),
  },
  popularCityText: {
    color: '#4A5565', // Exact Figma color
    fontSize: scale(14),
    lineHeight: scale(21), // 14 * 1.5
    textAlign: 'center',
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '400',
  },
  allCitiesContainer: {
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: scale(14),
    paddingHorizontal: 0,
  },
  cityItem: {
    paddingHorizontal: scale(14), // Exact Figma padding
    paddingVertical: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6', // Exact Figma separator color
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cityItemLast: {
    borderBottomWidth: 0, // Remove border from last item
  },
  cityItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8), // Exact Figma gap between icon and text
    width: '100%',
  },
  cityIconContainer: {
    width: scale(28),
    height: scale(28),
    justifyContent: 'center',
    alignItems: 'center',
  },
  cityIcon: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: '#F3F4F6', // Exact Figma icon background
    justifyContent: 'center',
    alignItems: 'center',
  },
  cityIconSelected: {
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 2,
    borderColor: Theme.colors.primaryMedium,
  },
  cityInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  cityName: {
    fontSize: scale(14),
    lineHeight: scale(21), // 14 * 1.5
    color: '#101828', // Exact Figma color
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '400',
    marginTop: scale(0), // Adjust for exact Figma positioning
  },
  cityState: {
    fontSize: scale(12),
    lineHeight: scale(14), // 10.5 * 1.3333333333333333
    color: '#6B7280', // WCAG AA compliant
    fontFamily: Theme.typography.body.fontFamily,
    fontWeight: '400',
  },
  bottomSection: {
    backgroundColor: Theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6', // Exact Figma border
    paddingHorizontal: scale(21),
    paddingTop: verticalScale(22),
    paddingBottom: verticalScale(21),
    // Shadow: 0px -4px 20px 0px rgba(0, 0, 0, 0.05)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 8,
  },
  continueButton: {
    height: scale(42),
    backgroundColor: '#32C96A', // Exact Figma green when enabled
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.shadows.buttonPrimary,
  },
  continueButtonDisabled: {
    backgroundColor: '#E5E7EB', // Exact Figma disabled color
    opacity: 0.5,
  },
  continueButtonText: {
    fontSize: scale(15.75),
    lineHeight: scale(24.5), // 15.75 * 1.5555555555555556
    fontWeight: '700',
    textAlign: 'center',
  },
});

