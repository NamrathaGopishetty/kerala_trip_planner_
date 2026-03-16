/*import React, { useState } from "react";
import { View, Text, Button, StyleSheet, TextInput } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { getKeralaPlaces } from "../utils/places";
import { getMonthlyWeather } from "../utils/weather";
import { getBudget } from "../utils/budget";

export default function HomeScreen({ navigation, route }) {
  const { username } = route.params;
  const [month, setMonth] = useState("1");
  const [type, setType] = useState("Adventure");
  const [days, setDays] = useState("3");

  const handleSearch = async () => {
    const places = await getKeralaPlaces(type.toLowerCase());
    const weather = await getMonthlyWeather(10.85, 76.27, month); // Kerala center
    const budget = await getBudget(10.85, 76.27, parseInt(days));

    navigation.navigate("Results", { places, weather, budget, type, days });
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>Welcome, {username}!</Text>

      <Text>Select Travel Month:</Text>
      <Picker selectedValue={month} style={styles.picker} onValueChange={setMonth}>
        {Array.from({ length: 12 }, (_, i) => (
          <Picker.Item label={`Month ${i + 1}`} value={`${i + 1}`} key={i} />
        ))}
      </Picker>

      <Text>Select Place Type:</Text>
      <Picker selectedValue={type} style={styles.picker} onValueChange={setType}>
        <Picker.Item label="Adventure" value="Adventure" />
        <Picker.Item label="Spiritual" value="Spiritual" />
        <Picker.Item label="Peaceful" value="Peaceful" />
        <Picker.Item label="Historic" value="Historic" />
        <Picker.Item label="Foodie" value="Foodie" />
      </Picker>

      <Text>Number of Days:</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={days}
        onChangeText={setDays}
      />

      <Button title="Plan My Trip" onPress={handleSearch} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  welcome: { fontSize: 20, marginBottom: 10 },
  picker: { height: 50, width: "100%" },
  input: { borderWidth: 1, padding: 8, marginVertical: 10, width: "100%" },
});*/

import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  TextInput, 
  ScrollView,
  ActivityIndicator,
  Alert,
  StatusBar
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLanguage } from "../context/LanguageContext";
import Sidebar from "../components/Sidebar";
import { getKeralaPlacesSmart } from "../utils/places";
import { getMonthlyWeather } from "../utils/weather";
import { getBudget } from "../utils/budget";

const MONTHS = [
  { name: "January", value: "1", emoji: "❄️" },
  { name: "February", value: "2", emoji: "🌸" },
  { name: "March", value: "3", emoji: "🌺" },
  { name: "April", value: "4", emoji: "🌻" },
  { name: "May", value: "5", emoji: "☀️" },
  { name: "June", value: "6", emoji: "🌧️" },
  { name: "July", value: "7", emoji: "🌧️" },
  { name: "August", value: "8", emoji: "🌧️" },
  { name: "September", value: "9", emoji: "🌦️" },
  { name: "October", value: "10", emoji: "🍂" },
  { name: "November", value: "11", emoji: "🍁" },
  { name: "December", value: "12", emoji: "🎄" },
];

const TRIP_TYPES = [
  { name: "Adventure", emoji: "🏔️", description: "Hiking, trekking, water sports" },
  { name: "Spiritual", emoji: "🕉️", description: "Temples, meditation, yoga" },
  { name: "Peaceful", emoji: "🌿", description: "Nature, backwaters, relaxation" },
  { name: "Historic", emoji: "🏛️", description: "Heritage sites, museums, culture" },
  { name: "Foodie", emoji: "🍽️", description: "Local cuisine, food tours" },
];

const KERALA_CITIES = [
  { name: "Kochi", lat: 9.9312, lon: 76.2673 },
  { name: "Munnar", lat: 10.0889, lon: 77.0595 },
  { name: "Alleppey", lat: 9.4981, lon: 76.3388 },
  { name: "Thiruvananthapuram", lat: 8.5241, lon: 76.9366 },
  { name: "Kozhikode", lat: 11.2588, lon: 75.7804 },
  { name: "Thrissur", lat: 10.5276, lon: 76.2144 },
  { name: "Kannur", lat: 11.8745, lon: 75.3704 },
  { name: "Kasaragod", lat: 12.5000, lon: 74.9833 },
];

export default function HomeScreen({ navigation, route }) {
  const { user } = route.params || {};
  const { t } = useLanguage();
  const [month, setMonth] = useState("1");
  const [type, setType] = useState("Adventure");
  const [days, setDays] = useState("3");
  const [persons, setPersons] = useState("2");
  const [city, setCity] = useState("Munnar");
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(user);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const selectedCity = KERALA_CITIES.find(c => c.name === city);
  const selectedMonth = MONTHS.find(m => m.value === month);
  const selectedType = TRIP_TYPES.find(t => t.name === type);

  useEffect(() => {
    // Check if user is logged in - but don't auto-logout
    const checkUserSession = async () => {
      try {
        console.log('HomeScreen: Checking user session, user param:', user);
        
        // If user is already passed as parameter, use it
        if (user) {
          console.log('HomeScreen: Using passed user parameter');
          setCurrentUser(user);
          return;
        }

        // Otherwise, check stored user session
        console.log('HomeScreen: No user param, checking AsyncStorage');
        const storedUser = await AsyncStorage.getItem('currentUser');
        if (storedUser) {
          console.log('HomeScreen: Found stored user');
          setCurrentUser(JSON.parse(storedUser));
        } else {
          console.log('HomeScreen: No stored user, redirecting to Welcome');
          // No user session, redirect to welcome
          navigation.navigate('Welcome');
        }
      } catch (error) {
        console.error('Error checking user session:', error);
        navigation.navigate('Welcome');
      }
    };

    checkUserSession();
  }, [user]);

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  const handleSearch = async () => {
    if (!days || parseInt(days) < 1 || parseInt(days) > 30) {
      Alert.alert(t('invalidInput'), t('validDaysRange'));
      return;
    }

    if (!persons || parseInt(persons) < 1 || parseInt(persons) > 20) {
      Alert.alert(t('invalidInput'), t('validPersonsRange'));
      return;
    }

    setLoading(true);
    try {
      // Get smart places
      const places = await getKeralaPlacesSmart({
        city: city,
        tripType: type.toLowerCase(),
        limit: 60,
        topN: 12,
        days: parseInt(days),
      });

      // Get weather data
      const weatherSummary = await getMonthlyWeather(
        selectedCity.lat,
        selectedCity.lon,
        parseInt(month, 10)
      );

      // Get budget calculation with number of persons
      const budget = await getBudget(selectedCity.lat, selectedCity.lon, parseInt(days), city, parseInt(persons));

      // Navigate to results
      navigation.navigate("Results", {
        places,
        weather: weatherSummary,
        budget,
        type,
        days,
        persons,
        city,
        month: selectedMonth.name,
        user: currentUser,
      });
    } catch (err) {
      console.error("Error fetching trip data:", err);
      Alert.alert(t('error'), t('failedToFetchTripData'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
      
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity 
            style={styles.menuButton}
            onPress={toggleSidebar}
          >
            <Text style={styles.menuButtonText}>☰</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.welcome}>{t('welcomeBackUser', { name: currentUser?.name || 'User' })}</Text>
            <Text style={styles.subtitle}>{t('planPerfectTrip')}</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>
      </View>

      <View style={styles.formContainer}>
        {/* City Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('chooseCity')}</Text>
          <View style={styles.pickerContainer}>
            <Picker 
              selectedValue={city} 
              style={styles.picker} 
              onValueChange={setCity}
            >
              {KERALA_CITIES.map((cityItem) => (
                <Picker.Item 
                  key={cityItem.name}
                  label={cityItem.name} 
                  value={cityItem.name} 
                />
              ))}
            </Picker>
          </View>
        </View>

        {/* Month Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('selectTravelMonth')}</Text>
          <View style={styles.pickerContainer}>
            <Picker 
              selectedValue={month} 
              style={styles.picker} 
              onValueChange={setMonth}
            >
              {MONTHS.map((monthItem) => (
                <Picker.Item 
                  key={monthItem.value}
                  label={`${monthItem.emoji} ${monthItem.name}`} 
                  value={monthItem.value} 
                />
              ))}
            </Picker>
          </View>
        </View>

        {/* Trip Type Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('tripType')}</Text>
          <View style={styles.pickerContainer}>
            <Picker 
              selectedValue={type} 
              style={styles.picker} 
              onValueChange={setType}
            >
              {TRIP_TYPES.map((typeItem) => (
                <Picker.Item 
                  key={typeItem.name}
                  label={`${typeItem.emoji} ${typeItem.name}`} 
                  value={typeItem.name} 
                />
              ))}
            </Picker>
          </View>
          <Text style={styles.description}>{selectedType.description}</Text>
        </View>

        {/* Days Input */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('numberOfDays')}</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={days}
            onChangeText={setDays}
            placeholder={t('enterNumberOfDays')}
            placeholderTextColor="#999"
            maxLength={2}
          />
        </View>

        {/* Number of Persons Input */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('numberOfPersons')}</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={persons}
            onChangeText={setPersons}
            placeholder={t('enterNumberOfPersons')}
            placeholderTextColor="#999"
            maxLength={2}
          />
        </View>

        {/* Plan Button */}
        <TouchableOpacity 
          style={[styles.planButton, loading && styles.planButtonDisabled]}
          onPress={handleSearch}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.planButtonText}>{t('planMyTrip')}</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Sidebar */}
      <Sidebar 
        isVisible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        navigation={navigation}
        user={currentUser}
      />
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
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuButton: {
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  menuButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerSpacer: {
    width: 50,
  },
  welcome: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#E8F5E8',
  },
  formContainer: {
    padding: 20,
  },
  section: {
    marginBottom: 25,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 5,
  },
  pickerContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  picker: {
    height: 50,
    color: '#2E7D32',
  },
  input: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 16,
    color: '#2E7D32',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  planButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  planButtonDisabled: {
    backgroundColor: '#A5D6A7',
  },
  planButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

