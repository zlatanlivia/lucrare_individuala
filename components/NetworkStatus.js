import { View, Text, StyleSheet } from 'react-native';
import { useWishlist } from '../context/WishlistContext';
import { Ionicons } from '@expo/vector-icons';

export default function NetworkStatus() {
  const { isOnline } = useWishlist();

  if (isOnline) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Ionicons name="cloud-offline-outline" size={16} color="#fff" />
      <Text style={styles.text}>Fără conexiune la internet</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF9500',
    padding: 8,
    gap: 8,
  },
  text: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
});

