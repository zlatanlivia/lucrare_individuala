# Lista Dorințe - Wishlist App

A React Native mobile app built with Expo for managing your wishlist items.

## Features

✅ **Custom Styles**: All styles use `StyleSheet.create`  
✅ **Responsive Layout**: Flexbox-based responsive design  
✅ **Lists**: FlatList with ItemSeparatorComponent and ListHeaderComponent  
✅ **Navigation**: Expo Router with Stack + Tabs navigators and dynamic routes (`/item/[id]`)  
✅ **State Management**: 
   - Local state with `useState` and `useEffect`
   - Global state with Context API
✅ **Forms & Validation**: React Hook Form + Zod validation for all inputs  
✅ **Networking**: Fetch API integration (ready for REST API consumption)  
✅ **Data Persistence**:
   - Non-sensitive data: AsyncStorage
   - Sensitive data: expo-secure-store (for auth tokens)
   - Structured data: expo-sqlite for CRUD operations
✅ **Network Status**: @react-native-community/netinfo integration  
✅ **Native Features**: 
   - Camera integration with permissions
   - Image picker with permissions
   - Proper permission handling with settings guidance
✅ **Local Notifications**: expo-notifications with user interaction listeners

## Project Structure

```
App.js                    # Main entry point with React Navigation
screens/
  AllItemsScreen.js       # All items screen
  ActiveItemsScreen.js    # Active items screen
  PurchasedItemsScreen.js # Purchased items screen
  AddItemScreen.js        # Add item form screen
  ItemDetailScreen.js     # Item detail screen (dynamic route)
context/
  WishlistContext.js      # Global state management
components/
  NetworkStatus.js        # Network status indicator
utils/
  database.js             # SQLite database operations
  secureStorage.js        # Secure storage utilities
  sampleData.js           # Sample data for testing
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. For iOS, you may need to install pods:
```bash
cd ios && pod install && cd ..
```

## Running

Start the Expo development server:
```bash
npm start
```

Then:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on your device

## Usage

1. **View Items**: Navigate between "Toate" (All), "Active", and "Achizzionate" (Purchased) tabs
2. **Add Item**: Tap "Adaugă Articol" button to add a new wishlist item
3. **Edit Item**: Tap on any item to view details and edit
4. **Mark as Purchased**: Toggle the purchased status from the item detail screen
5. **Add Images**: Use camera or image picker when adding/editing items

## Permissions

The app requires the following permissions:
- **Camera**: For taking photos of wishlist items
- **Media Library**: For selecting images from gallery

Permissions are requested when needed, with guidance to open settings if permanently denied.

## Data Storage

- **SQLite**: Primary storage for wishlist items (structured data)
- **AsyncStorage**: Backup storage for items
- **SecureStore**: For sensitive data like authentication tokens (ready for use)

## Notifications

The app sends local notifications when:
- A new item is added
- An item is marked as purchased/unpurchased

Notification interactions are handled with listeners.

