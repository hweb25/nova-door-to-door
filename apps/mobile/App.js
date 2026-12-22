import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import { ConnectivityProvider } from "./src/context/ConnectivityContext";
import AppNavigator from "./src/navigation/AppNavigator";
import "./src/services/liveTracking"; // registers the background location task
import Toast from "react-native-toast-message";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";

const queryClient = new QueryClient();

export default function App() {
  useEffect(() => {
    // Cache le splash Expo dès que possible
    SplashScreen.hideAsync();
  }, []);

  return (
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ConnectivityProvider>
              <NavigationContainer>
                <AppNavigator />
              </NavigationContainer>
              <Toast />
            </ConnectivityProvider>
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
  );
}
