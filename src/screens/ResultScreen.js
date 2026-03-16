import React from "react";
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  StatusBar,
  Alert,
  Share
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import PlaceCard from "../components/PlaceCard";
import { useLanguage } from "../context/LanguageContext";

export default function ResultScreen({ route, navigation }) {
  const { places, weather, budget, type, days, persons, city, month, user } = route.params;
  const { t } = useLanguage();
  
  // Debug log to check budget structure
  console.log('Budget data:', budget);

  const formatBudget = (amount) => {
    // Handle both number and object budget formats
    const budgetAmount = typeof amount === 'object' ? (amount.total || amount) : amount;
    const numericAmount = typeof budgetAmount === 'number' ? budgetAmount : parseInt(budgetAmount) || 0;
    
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(numericAmount);
  };

  const getWeatherIcon = (weatherText) => {
    if (weatherText.includes('Rainy')) return '🌧️';
    if (weatherText.includes('Hot')) return '☀️';
    if (weatherText.includes('Cold')) return '🥶';
    if (weatherText.includes('Pleasant')) return '😊';
    if (weatherText.includes('Moderate')) return '🌦️';
    return '🌤️';
  };

  const getTypeEmoji = (type) => {
    const typeEmojis = {
      'Adventure': '🏔️',
      'Spiritual': '🕉️',
      'Peaceful': '🌿',
      'Historic': '🏛️',
      'Foodie': '🍽️'
    };
    return typeEmojis[type] || '🎯';
  };

  const generateTripSummary = () => {
    const budgetTotal = typeof budget === 'object' ? (budget.total || budget) : budget;
    const weatherSummary = weather.summary || weather;
    
    return `🌴 Kerala Trip Plan - ${type} Adventure

📍 Destination: ${city}
📅 Month: ${month}
⏰ Duration: ${days} days

🌤️ Weather: ${weatherSummary}
💰 Budget: ${formatBudget(budgetTotal)}

🎯 Top Places to Visit:
${places.slice(0, 5).map((place, index) => `${index + 1}. ${place.name} (${place.city})`).join('\n')}

${places.length > 5 ? `... and ${places.length - 5} more amazing places!` : ''}

Plan your perfect Kerala trip with our Kerala Trip Planner app! 🚀`;
  };

  const handleSharePlan = async () => {
    try {
      const tripSummary = generateTripSummary();
      await Share.share({
        message: tripSummary,
        title: 'My Kerala Trip Plan',
      });
    } catch (error) {
      Alert.alert(t('error'), t('somethingWentWrong'));
    }
  };

  const handleSavePlan = async () => {
    try {
      const tripData = {
        id: Date.now().toString(),
        type,
        city,
        month,
        days,
        weather,
        budget,
        places,
        createdAt: new Date().toISOString(),
      };

      // Get existing saved trips
      const existingTrips = await AsyncStorage.getItem('savedTrips');
      const savedTrips = existingTrips ? JSON.parse(existingTrips) : [];
      
      // Add new trip
      savedTrips.push(tripData);
      
      // Save back to storage
      await AsyncStorage.setItem('savedTrips', JSON.stringify(savedTrips));
      
      Alert.alert(
        t('saveSuccessTitle'), 
        t('saveSuccessMessage'),
        [{ text: t('ok') }]
      );
    } catch (error) {
      Alert.alert(t('error'), t('failedToSaveTrip'));
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" backgroundColor="#2E7D32" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>{t('back')}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('yourTripPlan')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Trip Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <Text style={styles.tripTitle}>
            {getTypeEmoji(type)} {type} Trip to {city}
          </Text>
          <Text style={styles.tripSubtitle}>{month} • {days} days</Text>
        </View>

        <View style={styles.summaryDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>{getWeatherIcon(weather.summary || weather)}</Text>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{t('weatherLabel')}</Text>
              <Text style={styles.detailValue}>{weather.summary || weather}</Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>💰</Text>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{t('estimatedBudget')}</Text>
              <Text style={styles.detailValue}>{formatBudget(budget)}</Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>📍</Text>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{t('placesToVisit')}</Text>
              <Text style={styles.detailValue}>{places.length} {t('locationsLabel')}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Budget Breakdown */}
      <View style={styles.budgetCard}>
        <Text style={styles.budgetTitle}>{t('budgetBreakdown')}</Text>
        <Text style={styles.budgetSubtitle}>
          {budget.tier ? `${budget.tier.charAt(0).toUpperCase() + budget.tier.slice(1)} tier pricing for ${budget.city}` : t('estimatedCosts')}
        </Text>
        
        <View style={styles.budgetItem}>
          <Text style={styles.budgetLabel}>{t('accommodation')} ({days} days)</Text>
          <Text style={styles.budgetValue}>{formatBudget(budget.breakdown?.accommodation || (typeof budget === 'object' ? budget.total * 0.6 : budget * 0.6))}</Text>
        </View>
        <View style={styles.budgetItem}>
          <Text style={styles.budgetLabel}>{t('foodDining')}</Text>
          <Text style={styles.budgetValue}>{formatBudget(budget.breakdown?.food || (typeof budget === 'object' ? budget.total * 0.25 : budget * 0.25))}</Text>
        </View>
        <View style={styles.budgetItem}>
          <Text style={styles.budgetLabel}>{t('transportationLabel')}</Text>
          <Text style={styles.budgetValue}>{formatBudget(budget.breakdown?.transportation || (typeof budget === 'object' ? budget.total * 0.15 : budget * 0.15))}</Text>
        </View>
        {budget.breakdown?.activities > 0 && (
          <View style={styles.budgetItem}>
            <Text style={styles.budgetLabel}>{t('activitiesTours')}</Text>
            <Text style={styles.budgetValue}>{formatBudget(budget.breakdown.activities)}</Text>
          </View>
        )}
        {budget.breakdown?.miscellaneous > 0 && (
          <View style={styles.budgetItem}>
            <Text style={styles.budgetLabel}>{t('miscellaneous')}</Text>
            <Text style={styles.budgetValue}>{formatBudget(budget.breakdown.miscellaneous)}</Text>
          </View>
        )}
        {budget.breakdown?.oneTime > 0 && (
          <View style={styles.budgetItem}>
            <Text style={styles.budgetLabel}>{t('oneTimeCosts')}</Text>
            <Text style={styles.budgetValue}>{formatBudget(budget.breakdown.oneTime)}</Text>
          </View>
        )}
        <View style={styles.budgetTotal}>
          <Text style={styles.budgetTotalLabel}>{t('total')}</Text>
          <Text style={styles.budgetTotalValue}>{formatBudget(budget)}</Text>
        </View>
      </View>

      {/* Weather Details Section */}
      {weather.recommendations && (
        <View style={styles.weatherCard}>
          <Text style={styles.weatherTitle}>{t('weatherDetails')}</Text>
          <Text style={styles.weatherDescription}>{weather.description}</Text>
          
          <View style={styles.weatherStats}>
            <View style={styles.weatherStat}>
              <Text style={styles.weatherStatLabel}>Temperature</Text>
              <Text style={styles.weatherStatValue}>
                {weather.temperature?.min?.toFixed(1)}°C - {weather.temperature?.max?.toFixed(1)}°C
              </Text>
            </View>
            <View style={styles.weatherStat}>
              <Text style={styles.weatherStatLabel}>Rainfall</Text>
              <Text style={styles.weatherStatValue}>
                {weather.precipitation?.total?.toFixed(0)}mm ({weather.precipitation?.level})
              </Text>
            </View>
            <View style={styles.weatherStat}>
              <Text style={styles.weatherStatLabel}>Season</Text>
              <Text style={styles.weatherStatValue}>{weather.season}</Text>
            </View>
          </View>

          <View style={styles.recommendationsSection}>
            <Text style={styles.recommendationsTitle}>{t('travelTips')}</Text>
            {weather.recommendations.map((rec, index) => (
              <View key={index} style={styles.recommendationItem}>
                <Text style={styles.recommendationBullet}>•</Text>
                <Text style={styles.recommendationText}>{rec}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Places Section */}
      <View style={styles.placesSection}>
        <Text style={styles.placesTitle}>{t('recommendedPlaces')}</Text>
        <Text style={styles.placesSubtitle}>
          {t('discoverBestInCity', { type: type.toLowerCase(), city })}
        </Text>
        
      <FlatList
        data={places}
        keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => <PlaceCard place={item} navigation={navigation} user={user} />}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
      />
    </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.shareButton} onPress={handleSharePlan}>
          <Text style={styles.shareButtonText}>{t('sharePlan')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} onPress={handleSavePlan}>
          <Text style={styles.saveButtonText}>{t('saveTrip')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#2E7D32',
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 15,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 60,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  summaryHeader: {
    marginBottom: 20,
    alignItems: 'center',
  },
  tripTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 5,
  },
  tripSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  summaryDetails: {
    gap: 15,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
  },
  detailIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
  },
  budgetCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  budgetTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 5,
  },
  budgetSubtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  budgetItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  budgetLabel: {
    fontSize: 14,
    color: '#666',
  },
  budgetValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
  },
  budgetTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 10,
    borderTopWidth: 2,
    borderTopColor: '#E0E0E0',
  },
  budgetTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  budgetTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  placesSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  placesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 5,
  },
  placesSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  actionButtons: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 30,
    gap: 10,
  },
  shareButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#FF9800',
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  weatherCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  weatherTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 10,
  },
  weatherDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  weatherStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    paddingVertical: 15,
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
  },
  weatherStat: {
    alignItems: 'center',
    flex: 1,
  },
  weatherStatLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
    fontWeight: '500',
  },
  weatherStatValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
  },
  recommendationsSection: {
    marginTop: 10,
  },
  recommendationsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 10,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  recommendationBullet: {
    fontSize: 16,
    color: '#4CAF50',
    marginRight: 10,
    marginTop: 2,
  },
  recommendationText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});
