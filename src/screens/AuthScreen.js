import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import emailjs from "emailjs-com";
import { useLanguage } from "../context/LanguageContext";

const AuthScreen = ({ navigation }) => {
  const [isLogin, setIsLogin] = useState(true);
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.email || !formData.password) {
      Alert.alert(t('error'), t('pleaseFillAllRequired'));
      return false;
    }

    if (!isLogin) {
      if (!formData.name) {
        Alert.alert(t('error'), t('nameRequired'));
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        Alert.alert(t('error'), t('passwordsDoNotMatch'));
        return false;
      }
      if (formData.password.length < 6) {
        Alert.alert(t('error'), t('passwordMinLength'));
        return false;
      }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Alert.alert(t('error'), t('invalidEmailAddress'));
      return false;
    }

    return true;
  };

  const sendWelcomeEmail = async (userData) => {
    try {
      // Initialize EmailJS with your credentials
      emailjs.init("YOUR_EMAILJS_PUBLIC_KEY"); // Replace with your actual EmailJS public key
      
      const templateParams = {
        to_email: userData.email,
        to_name: userData.name,
        from_name: "Kerala Trip Planner",
        message: `Welcome to Kerala Trip Planner, ${userData.name}! We're excited to help you plan your perfect Kerala adventure. Start exploring God's Own Country with our comprehensive trip planning tools.`,
        subject: "Welcome to Kerala Trip Planner!",
      };

      await emailjs.send(
        "YOUR_EMAILJS_SERVICE_ID", // Replace with your actual EmailJS service ID
        "YOUR_EMAILJS_TEMPLATE_ID", // Replace with your actual EmailJS template ID
        templateParams
      );

      console.log("Welcome email sent successfully");
    } catch (error) {
      console.log("Email sending failed:", error);
      // Don't show error to user as it's not critical for the app functionality
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      if (isLogin) {
        // Handle login
        const existingUsers = await AsyncStorage.getItem('registeredUsers');
        const users = existingUsers ? JSON.parse(existingUsers) : [];
        
        const user = users.find(u => u.email === formData.email && u.password === formData.password);
        
        if (!user) {
          Alert.alert(t('loginFailed'), t('invalidEmailOrPassword'));
          setLoading(false);
          return;
        }

        // Store current user session
        await AsyncStorage.setItem('currentUser', JSON.stringify(user));
        
        Alert.alert(
          t('loginSuccessful'),
          t('welcomeBackName', { name: user.name }),
          [
            {
              text: t('continue'),
              onPress: () => {
                navigation.navigate("Home", { user: user });
              }
            }
          ]
        );
      } else {
        // Handle registration
        const existingUsers = await AsyncStorage.getItem('registeredUsers');
        const users = existingUsers ? JSON.parse(existingUsers) : [];
        
        // Check if user already exists
        const existingUser = users.find(u => u.email === formData.email);
        if (existingUser) {
          Alert.alert(t('registrationFailed'), t('emailExists'));
          setLoading(false);
          return;
        }

        const userData = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        };

        // Add user to registered users
        users.push(userData);
        await AsyncStorage.setItem('registeredUsers', JSON.stringify(users));
        
        // Store current user session
        await AsyncStorage.setItem('currentUser', JSON.stringify(userData));

        // Send welcome email
        await sendWelcomeEmail(userData);

        Alert.alert(
          t('registrationSuccessful'),
          t('welcomeToAppName', { name: userData.name }),
          [
            {
              text: t('continue'),
              onPress: () => {
                navigation.navigate("Home", { user: userData });
              }
            }
          ]
        );
      }

    } catch (error) {
      console.error('Auth error:', error);
      Alert.alert(t('error'), t('somethingWentWrong'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar barStyle="light-content" backgroundColor="#2E7D32" />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🌴 Kerala Trip Planner</Text>
          <Text style={styles.subtitle}>
            {isLogin ? t('welcomeBack') : t('createAccount')}
          </Text>
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          {!isLogin && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('fullName')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('enterFullName')}
                value={formData.name}
                onChangeText={(value) => handleInputChange("name", value)}
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={styles.inputContainer}>
            <Text style={styles.label}>{t('emailAddress')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('enterEmail')}
              value={formData.email}
              onChangeText={(value) => handleInputChange("email", value)}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>{t('password')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('enterPassword')}
              value={formData.password}
              onChangeText={(value) => handleInputChange("password", value)}
              secureTextEntry
            />
          </View>

          {!isLogin && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('confirmPassword')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('confirmPasswordPlaceholder')}
                value={formData.confirmPassword}
                onChangeText={(value) => handleInputChange("confirmPassword", value)}
                secureTextEntry
              />
            </View>
          )}

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>
                {isLogin ? t('login') : t('signUp')}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => setIsLogin(!isLogin)}
          >
            <Text style={styles.switchButtonText}>
              {isLogin 
                ? t('dontHaveAccount')
                : t('alreadyHaveAccount')
              }
            </Text>
          </TouchableOpacity>
        </View>

        {/* Features */}
        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>{t('whatYouGet')}</Text>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>🗺️</Text>
            <Text style={styles.featureText}>{t('personalizedRecommendations')}</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>💰</Text>
            <Text style={styles.featureText}>{t('accurateBudgetCalculations')}</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>🌤️</Text>
            <Text style={styles.featureText}>{t('realTimeWeather')}</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>💾</Text>
            <Text style={styles.featureText}>{t('saveShareTrips')}</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  header: {
    backgroundColor: "#2E7D32",
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#E8F5E8",
    textAlign: "center",
  },
  formContainer: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  submitButton: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  switchButton: {
    marginTop: 20,
    alignItems: "center",
  },
  switchButtonText: {
    color: "#4CAF50",
    fontSize: 16,
    fontWeight: "600",
  },
  featuresContainer: {
    backgroundColor: "#fff",
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
    textAlign: "center",
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  featureText: {
    fontSize: 16,
    color: "#666",
    flex: 1,
  },
});

export default AuthScreen;
