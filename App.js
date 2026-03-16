import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { StatusBar } from "react-native";
import { LanguageProvider } from "./src/context/LanguageContext";
import WelcomeScreen from "./src/screens/WelcomeScreen";
import AuthScreen from "./src/screens/AuthScreen";
import LoginScreen from "./src/screens/LoginScreen";
import HomeScreen from "./src/screens/HomeScreen";
import ResultScreen from "./src/screens/ResultScreen";
import PlaceDetailsScreen from "./src/screens/PlaceDetailsScreen";
import SavedTripsScreen from "./src/screens/SavedTripsScreen";

const Stack = createStackNavigator();

export default function App() {
  return (
    <LanguageProvider>
      <NavigationContainer>
        <StatusBar barStyle="light-content" backgroundColor="#2E7D32" />
        <Stack.Navigator 
        initialRouteName="Welcome"
        screenOptions={{
          headerShown: false,
          gestureEnabled: true,
          cardStyleInterpolator: ({ current, layouts }) => {
            return {
              cardStyle: {
                transform: [
                  {
                    translateX: current.progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [layouts.screen.width, 0],
                    }),
                  },
                ],
              },
            };
          },
        }}
      >
        <Stack.Screen 
          name="Welcome" 
          component={WelcomeScreen}
          options={{
            title: "Welcome to Kerala Trip Planner"
          }}
        />
        <Stack.Screen 
          name="Auth" 
          component={AuthScreen}
          options={{
            title: "Authentication"
          }}
        />
        <Stack.Screen 
          name="Login" 
          component={LoginScreen}
          options={{
            title: "Welcome to Kerala Trip Planner"
          }}
        />
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{
            title: "Plan Your Trip"
          }}
        />
        <Stack.Screen 
          name="Results" 
          component={ResultScreen}
          options={{
            title: "Your Trip Plan"
          }}
        />
        <Stack.Screen 
          name="PlaceDetails" 
          component={PlaceDetailsScreen}
          options={{
            title: "Place Details"
          }}
        />
        <Stack.Screen 
          name="SavedTrips" 
          component={SavedTripsScreen}
          options={{
            title: "My Saved Trips"
          }}
        />
      </Stack.Navigator>
      </NavigationContainer>
    </LanguageProvider>
  );
}

