import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import RouteScreen from '../screens/RouteScreen';
import WalletScreen from '../screens/WalletScreen';
import EditProfileScreen from '../screens/EditProfilScreen';
import StatsScreen from '../screens/StatsScreen';
import TrainingScreen from '../screens/TrainingScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_CONFIG = [
  { name: 'Accueil', component: DashboardScreen, icon: 'home', iconLib: 'material' },
  { name: 'Portefeuille', component: WalletScreen, icon: 'account-balance-wallet', iconLib: 'material' },
  { name: 'Missions', component: RouteScreen, icon: 'map', iconLib: 'ionicon' },
  { name: 'Stats', component: StatsScreen, icon: 'bar-chart', iconLib: 'material' },
  { name: 'Formation', component: TrainingScreen, icon: 'school', iconLib: 'material' },
];

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#F9D54A',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.55)',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ color, size, focused }) => {
          const config = TAB_CONFIG.find(t => t.name === route.name);
          if (!config) return null;

          if (route.name === 'Missions') {
            return (
              <View style={styles.missionIconContainer}>
                <LinearGradient
                  colors={focused ? ['#F9D54A', '#F3C93A'] : ['#FFFFFF', '#FFFFFF']}
                  style={styles.missionIconGradient}
                >
                  <Ionicons name="map" size={24} color="#262626" />
                </LinearGradient>
              </View>
            );
          }

          const iconSize = 23;
          if (focused) {
            return (
              <View style={styles.activeIconWrap}>
                {config.iconLib === 'ionicon' ? (
                  <Ionicons name={config.icon} size={iconSize} color={color} />
                ) : (
                  <MaterialIcons name={config.icon} size={iconSize} color={color} />
                )}
              </View>
            );
          }

          if (config.iconLib === 'ionicon') {
            return <Ionicons name={config.icon} size={iconSize} color={color} />;
          }
          return <MaterialIcons name={config.icon} size={iconSize} color={color} />;
        },
      })}
    >
      {TAB_CONFIG.map(tab => (
        <Tab.Screen key={tab.name} name={tab.name} component={tab.component} />
      ))}
    </Tab.Navigator>
  );
};

const AuthNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
  </Stack.Navigator>
);

const AppNavigator = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen
            name="profile"
            component={EditProfileScreen}
            options={{
              headerShown: true,
              title: 'Mon Profil',
              headerStyle: { backgroundColor: '#EEECE5' },
              headerTintColor: '#262626',
              headerTitleStyle: { fontWeight: '400' }, headerShadowVisible: false,
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    right: 14,
    height: 70,
    borderRadius: 36,
    backgroundColor: '#262626',
    borderTopWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 16,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  activeIconWrap: {
    backgroundColor: 'rgba(249, 213, 74, 0.16)',
    width: 40,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missionIconContainer: {
    marginTop: -24,
  },
  missionIconGradient: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#0F172A',
    shadowColor: '#F9D54A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
  },
});

export default AppNavigator;
