import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, TextInput, ScrollView } from 'react-native';
import { useWishlist } from '../context/WishlistContext';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useState, useMemo } from 'react';

export default function ActiveItemsScreen() {
  const { items, lists } = useWishlist();
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');

  const activeItems = useMemo(() => {
    return items.filter(item => !item.purchased);
  }, [items]);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) {
      return activeItems;
    }
    const query = searchQuery.toLowerCase();
    return activeItems.filter(item => 
      item.name.toLowerCase().includes(query) ||
      (item.description && item.description.toLowerCase().includes(query))
    );
  }, [activeItems, searchQuery]);

  const itemsByList = useMemo(() => {
    const grouped = {};
    // Show all lists, even if they have no items
    lists.forEach(list => {
      grouped[list.id] = {
        list,
        items: filteredItems.filter(item => item.listId === list.id),
      };
    });
    // Don't show "Fără listă" section - items should be assigned to a list
    return grouped;
  }, [filteredItems, lists]);

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.itemCard}
      onPress={() => navigation.navigate('ItemDetail', { id: item.id })}
    >
      <Image 
        source={{ uri: item.image || 'https://via.placeholder.com/100' }} 
        style={styles.itemImage}
      />
      <View style={styles.itemContent}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPrice}>{item.price} MDL</Text>
      </View>
      <View style={styles.itemIcon}>
        <Ionicons name="heart-outline" size={24} color="#8E8E93" />
      </View>
    </TouchableOpacity>
  );

  const ItemSeparator = () => <View style={styles.separator} />;

  const ListHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Liste</Text>
        <TouchableOpacity 
          style={styles.addListButton}
          onPress={() => navigation.navigate('ManageLists')}
        >
          <Ionicons name="add-circle" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#8E8E93" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Caută articole..."
          placeholderTextColor="#8E8E93"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color="#8E8E93" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderListSection = (listId, listData) => {
    return (
      <View key={listId} style={styles.listSection}>
        <View style={styles.listHeader}>
          <View style={[styles.listColorIndicator, { backgroundColor: listData.list.color }]} />
          <Text style={styles.listName}>{listData.list.name}</Text>
          <Text style={styles.listItemCount}>({listData.items.length})</Text>
        </View>
        {listData.items.length === 0 ? (
          <View style={styles.emptyListMessage}>
            <Text style={styles.emptyListText}>Nu există articole în această listă</Text>
          </View>
        ) : (
          <>
            {listData.items.map((item) => (
              <TouchableOpacity 
                key={item.id}
                style={styles.itemCard}
                onPress={() => navigation.navigate('ItemDetail', { id: item.id })}
              >
                <Image 
                  source={{ uri: item.image || 'https://via.placeholder.com/100' }} 
                  style={styles.itemImage}
                />
                <View style={styles.itemContent}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemPrice}>{item.price} MDL</Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={[]}
        renderItem={() => null}
        keyExtractor={() => 'header'}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          <ScrollView contentContainerStyle={styles.listContent}>
            {lists.length > 0 ? (
              Object.entries(itemsByList).map(([listId, listData]) => 
                renderListSection(listId, listData)
              )
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="list-outline" size={64} color="#8E8E93" />
                <Text style={styles.emptyStateText}>Se încarcă listele...</Text>
              </View>
            )}
            {lists.length > 0 && Object.keys(itemsByList).length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons name="list-outline" size={64} color="#8E8E93" />
                <Text style={styles.emptyStateText}>Nu există articole în liste</Text>
                <Text style={styles.emptyStateSubtext}>Adaugă articole și selectează o listă</Text>
              </View>
            )}
          </ScrollView>
        }
        contentContainerStyle={styles.listContent}
      />
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => navigation.navigate('AddItem')}
      >
        <Text style={styles.addButtonText}>Adaugă Articol</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  headerContainer: {
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  addListButton: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    paddingVertical: 0,
  },
  clearButton: {
    marginLeft: 8,
    padding: 4,
  },
  listSection: {
    marginBottom: 24,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  listColorIndicator: {
    width: 4,
    height: 20,
    borderRadius: 2,
    marginRight: 8,
  },
  listName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },
  listItemCount: {
    fontSize: 14,
    color: '#8E8E93',
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#E5E5EA',
  },
  itemContent: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    color: '#8E8E93',
  },
  itemIcon: {
    marginLeft: 12,
  },
  separator: {
    height: 12,
  },
  addButton: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 8,
    textAlign: 'center',
  },
  emptyListMessage: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  emptyListText: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
