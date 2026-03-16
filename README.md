# 🌴 Kerala Trip Planner

A beautiful and comprehensive mobile app for planning your perfect Kerala trip with accurate weather reports, detailed budget calculations, and personalized recommendations.

## ✨ Features

### 🎨 Enhanced UI/UX
- **Modern Design**: Beautiful, mobile-first interface with Kerala-inspired color scheme
- **Smooth Animations**: Fluid transitions and gesture-based navigation
- **Responsive Layout**: Optimized for all mobile screen sizes
- **Intuitive Flow**: User-friendly navigation with clear visual hierarchy

### 🌤️ Accurate Weather Reports
- **Real-time Data**: Integration with multiple weather APIs for accurate forecasts
- **Kerala-specific**: Tailored weather patterns for different regions and seasons
- **Detailed Information**: Temperature ranges, precipitation levels, wind conditions
- **Travel Tips**: Personalized recommendations based on weather conditions
- **Fallback System**: Reliable historical data when APIs are unavailable

### 💰 Precise Budget Calculation
- **City-specific Pricing**: Different pricing tiers for various Kerala cities
- **Detailed Breakdown**: Accommodation, food, transportation, activities, and miscellaneous costs
- **Dynamic Pricing**: Real-time adjustments based on location and season
- **Multiple Tiers**: Budget, standard, premium, and tourist pricing options
- **One-time Costs**: Travel expenses, emergency funds, and additional charges

### 🏙️ City Selection
- **8 Major Cities**: Kochi, Munnar, Alleppey, Thiruvananthapuram, Kozhikode, Thrissur, Kannur, Kasaragod
- **Accurate Coordinates**: Precise latitude/longitude for each city
- **Localized Data**: Weather and budget calculations specific to selected city

### 📅 Smart Month Selection
- **Month Names**: User-friendly month names instead of numbers
- **Seasonal Icons**: Visual indicators for each month
- **Kerala Seasons**: Southwest Monsoon, Northeast Monsoon, Pre-Monsoon, and Winter
- **Seasonal Recommendations**: Tips based on Kerala's unique climate patterns

### 🎯 Trip Type Recommendations
- **5 Categories**: Adventure, Spiritual, Peaceful, Historic, and Foodie
- **Smart Filtering**: AI-powered place recommendations based on trip type
- **Detailed Descriptions**: Clear explanations of what each trip type offers
- **Scoring System**: Places ranked by relevance, popularity, and importance

### 📍 Enhanced Place Cards
- **Rich Information**: Name, city, category, coordinates, and ratings
- **Visual Indicators**: Category icons and recommendation badges
- **Scoring System**: Color-coded recommendation levels
- **Detailed Stats**: Importance, popularity, and confidence scores

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- Expo CLI
- React Native development environment

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kerala-trip-planner
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API Keys**
   - Update `src/config/keys.js` with your Geoapify API key
   - Add weather API keys if needed

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on device/simulator**
   ```bash
   npm run android  # for Android
   npm run ios      # for iOS
   npm run web      # for web
   ```

## 🏗️ Project Structure

```
kerala-trip-planner/
├── src/
│   ├── components/
│   │   └── PlaceCard.js          # Enhanced place display component
│   ├── config/
│   │   └── keys.js               # API configuration
│   ├── screens/
│   │   ├── LoginScreen.js        # Beautiful welcome screen
│   │   ├── HomeScreen.js         # Trip planning interface
│   │   └── ResultScreen.js       # Detailed results display
│   └── utils/
│       ├── budget.js             # Advanced budget calculations
│       ├── places.js             # Smart place recommendations
│       └── weather.js            # Comprehensive weather data
├── App.js                        # Main app component
├── package.json                  # Dependencies and scripts
└── README.md                     # This file
```

## 🔧 Technical Features

### Weather API Integration
- **Primary**: Open-Meteo Climate API
- **Fallback**: Historical weather data
- **Features**: Temperature, precipitation, wind speed, seasonal patterns

### Budget Calculation Engine
- **Dynamic Pricing**: Based on city tier and season
- **Real-time Data**: Hotel and restaurant availability
- **Comprehensive Breakdown**: 6 cost categories with detailed calculations

### Place Recommendation System
- **Smart Filtering**: Multiple categories per trip type
- **Geographic Proximity**: Distance-based scoring
- **Quality Metrics**: Popularity, importance, and confidence scores
- **Deduplication**: Removes nearby duplicate locations

### Mobile Optimization
- **Touch-friendly**: Large buttons and touch targets
- **Keyboard Handling**: Proper keyboard avoidance
- **Loading States**: Visual feedback during data fetching
- **Error Handling**: Graceful error management with user feedback

## 🎨 Design System

### Color Palette
- **Primary Green**: #2E7D32 (Kerala's lush landscape)
- **Accent Green**: #4CAF50 (Fresh and vibrant)
- **Background**: #F5F5F5 (Clean and modern)
- **Text**: #333333 (High contrast readability)

### Typography
- **Headers**: Bold, 18-32px
- **Body**: Regular, 14-16px
- **Captions**: Light, 12-14px

### Components
- **Cards**: Rounded corners, subtle shadows
- **Buttons**: Rounded, with hover states
- **Inputs**: Clean borders, proper spacing
- **Navigation**: Smooth transitions, gesture support

## 📱 Mobile Flow

1. **Welcome Screen**: Beautiful landing with Kerala imagery
2. **Trip Planning**: Intuitive form with city, month, and type selection
3. **Results Display**: Comprehensive trip plan with all details
4. **Navigation**: Smooth transitions between screens

## 🔮 Future Enhancements

- **Offline Support**: Cache data for offline usage
- **User Accounts**: Save and share trip plans
- **Real-time Updates**: Live weather and pricing updates
- **Social Features**: Share trips with friends
- **Maps Integration**: Interactive place locations
- **Booking Integration**: Direct hotel and activity booking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the 0BSD License - see the package.json file for details.

## 🙏 Acknowledgments

- Kerala Tourism for inspiration
- Open-Meteo for weather data
- Geoapify for location services
- React Native community for excellent tools and libraries

---

**Built with ❤️ for Kerala, God's Own Country**
