import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  StatusBar,
  Dimensions,
  ScrollView,
} from "react-native";
import { useLanguage } from "../context/LanguageContext";
import LanguageSelector from "../components/LanguageSelector";

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen({ navigation }) {
  const { t } = useLanguage();
  
  const handleGetStarted = () => {
    navigation.navigate("Auth");
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2E7D32" />
      
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80' }}
        style={styles.backgroundImage}
        imageStyle={styles.imageStyle}
      >
        <View style={styles.overlay}>
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            {/* Language Selector */}
            <View style={styles.languageSelectorContainer}>
              <LanguageSelector />
            </View>
            
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>{t('welcomeTitle')}</Text>
              <Text style={styles.subtitle}>{t('welcomeSubtitle')}</Text>
            </View>

            {/* Features Section */}
            <View style={styles.featuresContainer}>
              <Text style={styles.featuresTitle}>{t('featuresTitle')}</Text>
              
              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>🗺️</Text>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{t('smartRecommendations')}</Text>
                  <Text style={styles.featureDescription}>{t('smartRecommendationsDesc')}</Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>💰</Text>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{t('accurateBudget')}</Text>
                  <Text style={styles.featureDescription}>{t('accurateBudgetDesc')}</Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>🌤️</Text>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{t('weatherInsights')}</Text>
                  <Text style={styles.featureDescription}>{t('weatherInsightsDesc')}</Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>🏨</Text>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{t('transportHotels')}</Text>
                  <Text style={styles.featureDescription}>{t('transportHotelsDesc')}</Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>📱</Text>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{t('saveShare')}</Text>
                  <Text style={styles.featureDescription}>{t('saveShareDesc')}</Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>🌍</Text>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{t('multiLanguage')}</Text>
                  <Text style={styles.featureDescription}>{t('multiLanguageDesc')}</Text>
                </View>
              </View>
            </View>

            {/* Get Started Button */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.getStartedButton}
                onPress={handleGetStarted}
                activeOpacity={0.8}
              >
                <Text style={styles.getStartedButtonText}>{t('getStarted')}</Text>
                <Text style={styles.getStartedButtonSubtext}>{t('getStartedSubtext')}</Text>
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {t('footerText')}
              </Text>
            </View>
          </ScrollView>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  imageStyle: {
    opacity: 0.8,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  languageSelectorContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 1000,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 18,
    color: '#E8F5E8',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  featuresContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    margin: 20,
    borderRadius: 20,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  featuresTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 25,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  featureIcon: {
    fontSize: 28,
    marginRight: 15,
    marginTop: 2,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 5,
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  getStartedButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 18,
    paddingHorizontal: 30,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  getStartedButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  getStartedButtonSubtext: {
    color: '#E8F5E8',
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#E8F5E8',
    textAlign: 'center',
    lineHeight: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
