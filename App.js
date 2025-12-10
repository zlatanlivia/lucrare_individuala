import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import * as Notifications from 'expo-notifications';

import { WishlistProvider } from './context/WishlistContext';
import NetworkStatus from './components/NetworkStatus';

// Screens
import AllItemsScreen from './screens/AllItemsScreen';
import ActiveItemsScreen from './screens/ActiveItemsScreen';
import PurchasedItemsScreen from './screens/PurchasedItemsScreen';
import AddItemScreen from './screens/AddItemScreen';
import ItemDetailScreen from './screens/ItemDetailScreen';
import ManageListsScreen from './screens/ManageListsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function TabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen
        name="AllItems"
        component={AllItemsScreen}
        options={{
          title: 'Lista Dorințe',
          tabBarLabel: 'Toate',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="list" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ActiveItems"
        component={ActiveItemsScreen}
        options={{
          title: 'Liste',
          tabBarLabel: 'Liste',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="folder" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="PurchasedItems"
        component={PurchasedItemsScreen}
        options={{
          title: 'Achiziționate',
          tabBarLabel: 'Achiziționate',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="checkmark-circle" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  useEffect(() => {
    // Request notification permissions
    Notifications.requestPermissionsAsync();
  }, []);

  return (
    <WishlistProvider>
      <StatusBar style="auto" />
      <View style={styles.container}>
        <NetworkStatus />
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Tabs" component={TabsNavigator} />
            <Stack.Screen
              name="AddItem"
              component={AddItemScreen}
              options={{
                presentation: 'modal',
                headerShown: true,
                title: 'Adaugă Articol',
              }}
            />
            <Stack.Screen
              name="ItemDetail"
              component={ItemDetailScreen}
              options={{
                headerShown: true,
                title: 'Detalii Articol',
              }}
            />
            <Stack.Screen
              name="ManageLists"
              component={ManageListsScreen}
              options={{
                headerShown: true,
                title: 'Listele mele',
              }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </View>
    </WishlistProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    backgroundColor: '#fff',
    elevation: 0,
    shadowOpacity: 0,
  },
  headerTitle: {
    fontWeight: 'bold',
    fontSize: 20,
    color: '#000',
  },
  tabBar: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
});

