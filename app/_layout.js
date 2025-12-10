import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { WishlistProvider } from '../context/WishlistContext';
import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import NetworkStatus from '../components/NetworkStatus';
import { View } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function RootLayout() {
  useEffect(() => {
    // Request notification permissions
    Notifications.requestPermissionsAsync();
  }, []);

  return (
    <WishlistProvider>
      <StatusBar style="auto" />
      <View style={{ flex: 1 }}>
        <NetworkStatus />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen 
            name="add-item" 
            options={{
              presentation: 'modal',
              headerShown: true,
              title: 'Adaugă Articol',
            }}
          />
          <Stack.Screen 
            name="item/[id]" 
            options={{
              headerShown: true,
              title: 'Detalii Articol',
            }}
          />
        </Stack>
      </View>
    </WishlistProvider>
  );
}

