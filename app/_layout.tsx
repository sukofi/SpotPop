import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text, Platform } from 'react-native';

import MapScreen from './(tabs)/index';
import ProfileScreen from './(tabs)/profile';
import { AuthProvider } from '../context/AuthContext';

const Tab = createBottomTabNavigator();

export default function RootLayout() {
  return (
    <AuthProvider>
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: '#FF6B35',
            tabBarInactiveTintColor: '#AAAAAA',
            tabBarStyle: {
              backgroundColor: '#FFFFFF',
              borderTopWidth: 0.5,
              borderTopColor: '#E5E5E5',
              shadowColor: '#000',
              shadowOpacity: 0.08,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: -2 },
              elevation: 8,
              height: Platform.OS === 'ios' ? 83 : 62,
            },
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '700',
              marginBottom: Platform.OS === 'android' ? 6 : 0,
            },
          }}
        >
          <Tab.Screen
            name="Map"
            component={MapScreen}
            options={{
              tabBarLabel: 'マップ',
              tabBarIcon: ({ color, size }) => (
                <Text style={{ fontSize: size - 2, color }}>🗺️</Text>
              ),
            }}
          />
          <Tab.Screen
            name="Profile"
            component={ProfileScreen}
            options={{
              tabBarLabel: 'プロフィール',
              tabBarIcon: ({ color, size }) => (
                <Text style={{ fontSize: size - 2, color }}>👤</Text>
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
    </AuthProvider>
  );
}
