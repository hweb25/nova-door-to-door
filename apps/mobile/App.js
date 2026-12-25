import React, { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import { ConnectivityProvider } from "./src/context/ConnectivityContext";
import AppNavigator from "./src/navigation/AppNavigator";
import "./src/services/liveTracking"; // registers the background location task
import Toast from "react-native-toast-message";
import AppDialog from "./src/components/AppDialog"; // replaces Alert.alert with Nova's dialog
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";
import WelcomeSplash from "./src/components/WelcomeSplash";
import { StripeTerminalProvider } from "@stripe/stripe-terminal-react-native";
import { connectionToken } from "./src/services/stripePay";

SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient();

export default function App() {
  const [intro, setIntro] = useState(true);

  return (
      <StripeTerminalProvider tokenProvider={connectionToken} logLevel="error">
      <SafeAreaProvider>
        <StatusBar style={intro ? "light" : "dark"} />
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ConnectivityProvider>
              <NavigationContainer>
                <AppNavigator />
              </NavigationContainer>
              <Toast />
              <AppDialog />
            </ConnectivityProvider>
          </AuthProvider>
        </QueryClientProvider>
        {intro && <WelcomeSplash onReady={() => SplashScreen.hideAsync().catch(() => {})} onDone={() => setIntro(false)} />}
      </SafeAreaProvider>
      </StripeTerminalProvider>
  );
}
