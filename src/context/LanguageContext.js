import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Translation strings
const translations = {
  en: {
    // Welcome Screen
    welcomeTitle: '🌴 Kerala Trip Planner',
    welcomeSubtitle: 'Discover God\'s Own Country',
    getStarted: 'Get Started',
    getStartedSubtext: 'Start Planning Your Trip',
    featuresTitle: 'Plan Your Perfect Kerala Adventure',
    smartRecommendations: 'Smart Recommendations',
    smartRecommendationsDesc: 'Get personalized place suggestions based on your preferences',
    accurateBudget: 'Accurate Budget Planning',
    accurateBudgetDesc: 'Calculate your trip costs with detailed breakdowns',
    weatherInsights: 'Weather Insights',
    weatherInsightsDesc: 'Get real-time weather updates for your travel dates',
    transportHotels: 'Transportation & Hotels',
    transportHotelsDesc: 'Find nearby bus stations, railways, airports, and hotels',
    saveShare: 'Save & Share',
    saveShareDesc: 'Save your trips and share your experiences with photos',
    multiLanguage: 'Multi-Language',
    multiLanguageDesc: 'Available in English and Hindi',
    footerText: 'Experience the beauty of Kerala with our comprehensive trip planning tool',
    
    // Auth Screen
    welcomeBack: 'Welcome Back!',
    createAccount: 'Create Your Account',
    fullName: 'Full Name',
    enterFullName: 'Enter your full name',
    emailAddress: 'Email Address',
    enterEmail: 'Enter your email',
    password: 'Password',
    enterPassword: 'Enter your password',
    confirmPassword: 'Confirm Password',
    confirmPasswordPlaceholder: 'Confirm your password',
    login: 'Login',
    signUp: 'Sign Up',
    dontHaveAccount: 'Don\'t have an account? Sign Up',
    alreadyHaveAccount: 'Already have an account? Login',
    whatYouGet: 'What you\'ll get:',
    personalizedRecommendations: 'Personalized trip recommendations',
    accurateBudgetCalculations: 'Accurate budget calculations',
    realTimeWeather: 'Real-time weather updates',
    saveShareTrips: 'Save and share your trips',
    
    // Home Screen
    welcomeBackUser: 'Welcome back, {name}! 👋',
    planPerfectTrip: 'Let\'s plan your perfect Kerala trip',
    myTrips: '💾 My Trips',
    logout: '🚪 Logout',
    chooseCity: '📍 Choose Your City',
    selectTravelMonth: '📅 Select Travel Month',
    tripType: '🎯 Trip Type',
    numberOfDays: '⏰ Number of Days',
    enterNumberOfDays: 'Enter number of days',
    numberOfPersons: '👥 Number of Persons',
    enterNumberOfPersons: 'Enter number of persons',
    planMyTrip: '🚀 Plan My Trip',
    
    // Place Details
    placeDetails: 'Place Details',
    back: '← Back',
    recommendationScore: 'Recommendation Score:',
    placeHighlights: '✨ Place Highlights',
    nearbyTransportation: '🚌 Nearby Transportation',
    nearbyHotels: '🏨 Nearby Hotels',
    getDirections: '🧭 Get Directions',
    addToTrip: '➕ Add to Trip',
    
    // Sidebar
    myProfile: 'My Profile',
    changeLanguage: 'Change Language',
    settings: 'Settings',
    help: 'Help',
    about: 'About',
    
    // Common
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    cancel: 'Cancel',
    ok: 'OK',
    continue: 'Continue',
    invalidInput: 'Invalid Input',
    somethingWentWrong: 'Something went wrong. Please try again.',
    selectLanguageTitle: 'Select Language',
    pleaseFillAllRequired: 'Please fill in all required fields',
    nameRequired: 'Please enter your name',
    passwordsDoNotMatch: 'Passwords do not match',
    passwordMinLength: 'Password must be at least 6 characters',
    invalidEmailAddress: 'Please enter a valid email address',
    loginFailed: 'Login Failed',
    invalidEmailOrPassword: 'Invalid email or password. Please check your credentials or register first.',
    loginSuccessful: 'Login Successful!',
    welcomeBackName: 'Welcome back, {name}!'
    ,
    registrationFailed: 'Registration Failed',
    emailExists: 'An account with this email already exists. Please login instead.',
    registrationSuccessful: 'Registration Successful!',
    welcomeToAppName: 'Welcome to Kerala Trip Planner, {name}! Check your email for a welcome message.',
    validDaysRange: 'Please enter a valid number of days (1-30)',
    validPersonsRange: 'Please enter a valid number of persons (1-20)',
    failedToFetchTripData: 'Failed to fetch trip data. Please try again.',
    locationCoordsNotAvailable: 'Location coordinates not available for this place.',
    getDirectionsTitle: 'Get Directions',
    chooseMapApp: 'Choose your preferred map app:',
    appNotAvailable: 'App Not Available',
    appNotInstalled: '{appName} is not installed on your device. Please install it or try another option.',
    failedToOpenMapApp: 'Failed to open the map app. Please try again or use a different option.',
    addToTripSuccessTitle: 'Success!',
    addedToSavedTrips: '{placeName} has been added to your saved trips. You can view it in "My Trips" section.',
    viewMyTripsLabel: 'View My Trips',
    yourTripPlan: 'Your Trip Plan',
    weatherLabel: 'Weather',
    estimatedBudget: 'Estimated Budget',
    placesToVisit: 'Places to Visit',
    locationsLabel: 'locations',
    budgetBreakdown: '💰 Budget Breakdown',
    estimatedCosts: 'Estimated costs',
    accommodation: 'Accommodation',
    foodDining: 'Food & Dining',
    transportationLabel: 'Transportation',
    activitiesTours: 'Activities & Tours',
    miscellaneous: 'Miscellaneous',
    oneTimeCosts: 'One-time Costs',
    total: 'Total',
    weatherDetails: '🌤️ Weather Details',
    travelTips: '💡 Travel Tips',
    recommendedPlaces: '🎯 Recommended Places',
    discoverBestInCity: 'Discover the best {type} spots in {city}',
    sharePlan: '📤 Share Plan',
    saveTrip: '💾 Save Trip',
    saveSuccessTitle: 'Success!',
    saveSuccessMessage: 'Your trip plan has been saved successfully!',
    failedToSaveTrip: 'Failed to save trip plan. Please try again.',
    mySavedTrips: 'My Saved Trips',
    newTrip: '+ New Trip',
    deleteTripTitle: 'Delete Trip',
    deleteTripConfirm: 'Are you sure you want to delete this trip?',
    successTripDeleted: 'Trip deleted successfully',
    failedToDeleteTrip: 'Failed to delete trip',
    noSavedTrips: 'No Saved Trips',
    startPlanningPrompt: 'Start planning your Kerala adventure and save your favorite trips here!',
    planNewTrip: 'Plan New Trip',
    loadingYourTrips: 'Loading your trips...'
  },
  hi: {
    // Welcome Screen
    welcomeTitle: '🌴 केरल यात्रा योजनाकार',
    welcomeSubtitle: 'भगवान के अपने देश की खोज करें',
    getStarted: 'शुरू करें',
    getStartedSubtext: 'अपनी यात्रा की योजना बनाना शुरू करें',
    featuresTitle: 'अपना सही केरल रोमांच योजना बनाएं',
    smartRecommendations: 'स्मार्ट सुझाव',
    smartRecommendationsDesc: 'अपनी पसंद के आधार पर व्यक्तिगत स्थान सुझाव प्राप्त करें',
    accurateBudget: 'सटीक बजट योजना',
    accurateBudgetDesc: 'विस्तृत विवरण के साथ अपनी यात्रा की लागत की गणना करें',
    weatherInsights: 'मौसम की जानकारी',
    weatherInsightsDesc: 'अपनी यात्रा की तारीखों के लिए रियल-टाइम मौसम अपडेट प्राप्त करें',
    transportHotels: 'परिवहन और होटल',
    transportHotelsDesc: 'पास के बस स्टेशन, रेलवे, हवाई अड्डे और होटल खोजें',
    saveShare: 'सहेजें और साझा करें',
    saveShareDesc: 'अपनी यात्राओं को सहेजें और तस्वीरों के साथ अपने अनुभव साझा करें',
    multiLanguage: 'बहुभाषी',
    multiLanguageDesc: 'अंग्रेजी और हिंदी में उपलब्ध',
    footerText: 'हमारे व्यापक यात्रा योजना उपकरण के साथ केरल की सुंदरता का अनुभव करें',
    
    // Auth Screen
    welcomeBack: 'वापस स्वागत है!',
    createAccount: 'अपना खाता बनाएं',
    fullName: 'पूरा नाम',
    enterFullName: 'अपना पूरा नाम दर्ज करें',
    emailAddress: 'ईमेल पता',
    enterEmail: 'अपना ईमेल दर्ज करें',
    password: 'पासवर्ड',
    enterPassword: 'अपना पासवर्ड दर्ज करें',
    confirmPassword: 'पासवर्ड की पुष्टि करें',
    confirmPasswordPlaceholder: 'अपने पासवर्ड की पुष्टि करें',
    login: 'लॉगिन',
    signUp: 'साइन अप',
    dontHaveAccount: 'खाता नहीं है? साइन अप करें',
    alreadyHaveAccount: 'पहले से खाता है? लॉगिन करें',
    whatYouGet: 'आपको क्या मिलेगा:',
    personalizedRecommendations: 'व्यक्तिगत यात्रा सुझाव',
    accurateBudgetCalculations: 'सटीक बजट गणना',
    realTimeWeather: 'रियल-टाइम मौसम अपडेट',
    saveShareTrips: 'अपनी यात्राओं को सहेजें और साझा करें',
    
    // Home Screen
    welcomeBackUser: 'वापस स्वागत है, {name}! 👋',
    planPerfectTrip: 'आइए अपनी सही केरल यात्रा की योजना बनाएं',
    myTrips: '💾 मेरी यात्राएं',
    logout: '🚪 लॉगआउट',
    chooseCity: '📍 अपना शहर चुनें',
    selectTravelMonth: '📅 यात्रा का महीना चुनें',
    tripType: '🎯 यात्रा का प्रकार',
    numberOfDays: '⏰ दिनों की संख्या',
    enterNumberOfDays: 'दिनों की संख्या दर्ज करें',
    numberOfPersons: '👥 व्यक्तियों की संख्या',
    enterNumberOfPersons: 'व्यक्तियों की संख्या दर्ज करें',
    planMyTrip: '🚀 मेरी यात्रा योजना बनाएं',
    
    // Place Details
    placeDetails: 'स्थान विवरण',
    back: '← वापस',
    recommendationScore: 'सुझाव स्कोर:',
    placeHighlights: '✨ स्थान की मुख्य विशेषताएं',
    nearbyTransportation: '🚌 पास का परिवहन',
    nearbyHotels: '🏨 पास के होटल',
    getDirections: '🧭 दिशा प्राप्त करें',
    addToTrip: '➕ यात्रा में जोड़ें',
    
    // Sidebar
    myProfile: 'मेरा प्रोफाइल',
    changeLanguage: 'भाषा बदलें',
    settings: 'सेटिंग्स',
    help: 'सहायता',
    about: 'के बारे में',
    
    // Common
    loading: 'लोड हो रहा है...',
    error: 'त्रुटि',
    success: 'सफलता',
    cancel: 'रद्द करें',
    ok: 'ठीक है',
    continue: 'जारी रखें',
    invalidInput: 'अमान्य इनपुट',
    somethingWentWrong: 'कुछ गलत हुआ। कृपया फिर से कोशिश करें।',
    selectLanguageTitle: 'भाषा चुनें',
    pleaseFillAllRequired: 'कृपया सभी आवश्यक फ़ील्ड भरें',
    nameRequired: 'कृपया अपना नाम दर्ज करें',
    passwordsDoNotMatch: 'पासवर्ड मेल नहीं खाते',
    passwordMinLength: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए',
    invalidEmailAddress: 'कृपया मान्य ईमेल पता दर्ज करें',
    loginFailed: 'लॉगिन विफल',
    invalidEmailOrPassword: 'अमान्य ईमेल या पासवर्ड। कृपया अपने क्रेडेंशियल्स जांचें या पहले रजिस्टर करें।',
    loginSuccessful: 'लॉगिन सफल!',
    welcomeBackName: 'वापस स्वागत है, {name}!'
    ,
    registrationFailed: 'पंजीकरण विफल',
    emailExists: 'इस ईमेल से खाता पहले से मौजूद है। कृपया लॉगिन करें।',
    registrationSuccessful: 'पंजीकरण सफल!',
    welcomeToAppName: 'केरल ट्रिप प्लानर में आपका स्वागत है, {name}! अपने ईमेल की जाँच करें।',
    validDaysRange: 'कृपया दिनों की वैध संख्या दर्ज करें (1-30)',
    validPersonsRange: 'कृपया व्यक्तियों की वैध संख्या दर्ज करें (1-20)',
    failedToFetchTripData: 'यात्रा डेटा प्राप्त करने में विफल। कृपया फिर से प्रयास करें।',
    locationCoordsNotAvailable: 'इस स्थान के लिए स्थान निर्देशांक उपलब्ध नहीं हैं।',
    getDirectionsTitle: 'दिशा प्राप्त करें',
    chooseMapApp: 'अपना पसंदीदा मैप ऐप चुनें:',
    appNotAvailable: 'ऐप उपलब्ध नहीं',
    appNotInstalled: '{appName} आपके डिवाइस में इंस्टॉल नहीं है। कृपया इसे इंस्टॉल करें या कोई अन्य विकल्प चुनें।',
    failedToOpenMapApp: 'मैप ऐप खोलने में विफल। कृपया फिर से प्रयास करें या कोई अन्य विकल्प उपयोग करें।',
    addToTripSuccessTitle: 'सफलता!',
    addedToSavedTrips: '{placeName} को आपकी सेव्ड यात्राओं में जोड़ दिया गया है। आप इसे "मेरी यात्राएं" सेक्शन में देख सकते हैं।',
    viewMyTripsLabel: 'मेरी यात्राएं देखें',
    yourTripPlan: 'आपकी यात्रा योजना',
    weatherLabel: 'मौसम',
    estimatedBudget: 'अनुमानित बजट',
    placesToVisit: 'घूमने की जगहें',
    locationsLabel: 'स्थान',
    budgetBreakdown: '💰 बजट विवरण',
    estimatedCosts: 'अनुमानित लागत',
    accommodation: 'आवास',
    foodDining: 'भोजन',
    transportationLabel: 'परिवहन',
    activitiesTours: 'गतिविधियाँ और टूर',
    miscellaneous: 'विविध',
    oneTimeCosts: 'एकमुश्त लागत',
    total: 'कुल',
    weatherDetails: '🌤️ मौसम विवरण',
    travelTips: '💡 यात्रा सुझाव',
    recommendedPlaces: '🎯 अनुशंसित स्थान',
    discoverBestInCity: '{city} में सर्वोत्तम {type} स्थान खोजें',
    sharePlan: '📤 योजना साझा करें',
    saveTrip: '💾 यात्रा सहेजें',
    saveSuccessTitle: 'सफलता!',
    saveSuccessMessage: 'आपकी यात्रा योजना सफलतापूर्वक सहेजी गई है!',
    failedToSaveTrip: 'यात्रा योजना सहेजने में विफल। कृपया फिर से प्रयास करें।',
    mySavedTrips: 'मेरी सेव्ड यात्राएं',
    newTrip: '+ नई यात्रा',
    deleteTripTitle: 'यात्रा हटाएं',
    deleteTripConfirm: 'क्या आप वाकई इस यात्रा को हटाना चाहते हैं?',
    successTripDeleted: 'यात्रा सफलतापूर्वक हटा दी गई',
    failedToDeleteTrip: 'यात्रा हटाने में विफल',
    noSavedTrips: 'कोई सेव्ड यात्राएं नहीं',
    startPlanningPrompt: 'अपनी केरल यात्रा की योजना बनाना शुरू करें और अपनी पसंदीदा यात्राएं यहां सहेजें!',
    planNewTrip: 'नई यात्रा योजना बनाएं',
    loadingYourTrips: 'आपकी यात्राएं लोड हो रही हैं...'
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('selectedLanguage');
      if (savedLanguage) {
        setLanguage(savedLanguage);
      }
    } catch (error) {
      console.error('Error loading language:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const changeLanguage = async (newLanguage) => {
    try {
      setLanguage(newLanguage);
      await AsyncStorage.setItem('selectedLanguage', newLanguage);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  };

  const t = (key, params = {}) => {
    let translation = translations[language]?.[key] || translations['en'][key] || key;
    
    // Replace parameters in translation
    Object.keys(params).forEach(param => {
      translation = translation.replace(`{${param}}`, params[param]);
    });
    
    return translation;
  };

  const value = {
    language,
    changeLanguage,
    t,
    isLoading,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
