import React, { createContext, useContext, useState, useEffect } from 'react';
import { initDatabase, getItems, addItemToDb, updateItemInDb, deleteItemFromDb, getLists, addListToDb, updateListInDb, deleteListFromDb } from '../utils/database';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import axios from 'axios';

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const [items, setItems] = useState([]);
  const [lists, setLists] = useState([]);
  const [isOnline, setIsOnline] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize database and load items
    const initialize = async () => {
      try {
        await initDatabase();
        await loadItems();
        await loadLists();
      } catch (error) {
        console.error('Error initializing app:', error);
      }
    };
    initialize();

    // Monitor network status
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected);
      if (state.isConnected) {
        syncWithServer();
      }
    });

    return () => unsubscribe();
  }, []);

  const loadItems = async () => {
    try {
      setLoading(true);
      const dbItems = await getItems();
      
      // If database is empty, you could initialize with sample data here
      // if (dbItems.length === 0) {
      //   const { sampleItems } = await import('../utils/sampleData');
      //   for (const item of sampleItems) {
      //     await addItemToDb(item);
      //   }
      //   setItems(sampleItems);
      // } else {
      //   setItems(dbItems);
      // }
      
      setItems(dbItems);
    } catch (error) {
      console.error('Error loading items:', error);
    } finally {
      setLoading(false);
    }
  };

  const syncWithServer = async () => {
    try {
      // In a real app, you would sync with your backend API
      // For now, we'll just log that sync would happen
      console.log('Syncing with server...');
      
      // Example: Fetch from a public API (using JSONPlaceholder as example)
      // const response = await axios.get('https://jsonplaceholder.typicode.com/posts');
      // You would then merge this data with local items
    } catch (error) {
      console.error('Error syncing with server:', error);
    }
  };

  const addItem = async (item) => {
    try {
      const newItem = {
        ...item,
        id: Date.now(),
        createdAt: new Date().toISOString(),
      };

      // Save to local database
      await addItemToDb(newItem);
      
      // Save to AsyncStorage as backup
      const storedItems = await AsyncStorage.getItem('wishlist_items');
      const itemsArray = storedItems ? JSON.parse(storedItems) : [];
      itemsArray.push(newItem);
      await AsyncStorage.setItem('wishlist_items', JSON.stringify(itemsArray));

      setItems(prev => [...prev, newItem]);

      // If online, sync with server
      if (isOnline) {
        try {
          // In a real app, you would POST to your API
          // await axios.post('https://your-api.com/items', newItem);
        } catch (error) {
          console.error('Error syncing item to server:', error);
        }
      }

      return newItem;
    } catch (error) {
      console.error('Error adding item:', error);
      throw error;
    }
  };

  const updateItem = async (id, updates) => {
    try {
      const updatedItem = {
        ...items.find(item => item.id === id),
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      await updateItemInDb(id, updatedItem);
      
      // Update AsyncStorage
      const storedItems = await AsyncStorage.getItem('wishlist_items');
      const itemsArray = storedItems ? JSON.parse(storedItems) : [];
      const index = itemsArray.findIndex(item => item.id === id);
      if (index !== -1) {
        itemsArray[index] = updatedItem;
        await AsyncStorage.setItem('wishlist_items', JSON.stringify(itemsArray));
      }

      setItems(prev => prev.map(item => item.id === id ? updatedItem : item));

      // If online, sync with server
      if (isOnline) {
        try {
          // await axios.put(`https://your-api.com/items/${id}`, updatedItem);
        } catch (error) {
          console.error('Error syncing update to server:', error);
        }
      }
    } catch (error) {
      console.error('Error updating item:', error);
      throw error;
    }
  };

  const deleteItem = async (id) => {
    try {
      await deleteItemFromDb(id);
      
      // Update AsyncStorage
      const storedItems = await AsyncStorage.getItem('wishlist_items');
      const itemsArray = storedItems ? JSON.parse(storedItems) : [];
      const filtered = itemsArray.filter(item => item.id !== id);
      await AsyncStorage.setItem('wishlist_items', JSON.stringify(filtered));

      setItems(prev => prev.filter(item => item.id !== id));

      // If online, sync with server
      if (isOnline) {
        try {
          // await axios.delete(`https://your-api.com/items/${id}`);
        } catch (error) {
          console.error('Error syncing delete to server:', error);
        }
      }
    } catch (error) {
      console.error('Error deleting item:', error);
      throw error;
    }
  };

  const togglePurchased = async (id) => {
    const item = items.find(i => i.id === id);
    if (item) {
      await updateItem(id, { purchased: !item.purchased });
    }
  };

  const loadLists = async () => {
    try {
      const dbLists = await getLists();
      
      // If no lists exist, create default lists
      if (dbLists.length === 0) {
        const defaultLists = [
          { name: 'Familie', color: '#007AFF' },
          { name: 'Prieteni', color: '#34C759' },
          { name: 'Călătorii', color: '#FF9500' },
        ];
        
        const createdLists = [];
        for (const list of defaultLists) {
          const newList = {
            ...list,
            id: Date.now() + Math.random(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          await addListToDb(newList);
          createdLists.push(newList);
        }
        
        setLists(createdLists);
      } else {
        setLists(dbLists);
      }
    } catch (error) {
      console.error('Error loading lists:', error);
    }
  };

  const addList = async (list) => {
    try {
      const newList = {
        ...list,
        id: Date.now(),
        createdAt: new Date().toISOString(),
      };

      await addListToDb(newList);
      setLists(prev => [...prev, newList]);
      return newList;
    } catch (error) {
      console.error('Error adding list:', error);
      throw error;
    }
  };

  const updateList = async (id, updates) => {
    try {
      const updatedList = {
        ...lists.find(list => list.id === id),
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      await updateListInDb(id, updatedList);
      setLists(prev => prev.map(list => list.id === id ? updatedList : list));
    } catch (error) {
      console.error('Error updating list:', error);
      throw error;
    }
  };

  const deleteList = async (id) => {
    try {
      await deleteListFromDb(id);
      setLists(prev => prev.filter(list => list.id !== id));
    } catch (error) {
      console.error('Error deleting list:', error);
      throw error;
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        lists,
        loading,
        isOnline,
        loadItems,
        loadLists,
        addItem,
        updateItem,
        deleteItem,
        togglePurchased,
        addList,
        updateList,
        deleteList,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return context;
}

