import * as SQLite from 'expo-sqlite';

let db = null;
let dbInitialized = false;

export const initDatabase = async () => {
  if (dbInitialized && db) {
    return db;
  }

  try {
    db = await SQLite.openDatabaseAsync('wishlist.db');
    
    // Create lists table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS lists (
        id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        color TEXT,
        createdAt TEXT,
        updatedAt TEXT
      );
    `);
    
    // Create items table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        description TEXT,
        image TEXT,
        purchased INTEGER DEFAULT 0,
        createdAt TEXT,
        updatedAt TEXT
      );
    `);
    
    // Migration: Add listId column if it doesn't exist
    try {
      // Check table schema to see if listId column exists
      const tableInfo = await db.getAllAsync('PRAGMA table_info(items);');
      const hasListIdColumn = tableInfo.some(col => col.name === 'listId');
      
      if (!hasListIdColumn) {
        await db.execAsync(`
          ALTER TABLE items ADD COLUMN listId INTEGER;
        `);
        console.log('Migration: Added listId column');
      } else {
        console.log('Migration: listId column already exists');
      }
    } catch (migrationError) {
      console.error('Migration error:', migrationError);
      // If migration fails, the app will still work but listId won't be available
    }
    
    dbInitialized = true;
    console.log('Database initialized');
    return db;
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const getItems = async () => {
  if (!db || !dbInitialized) {
    await initDatabase();
  }

  try {
    const result = await db.getAllAsync('SELECT * FROM items ORDER BY createdAt DESC;');
    return result.map(item => ({
      ...item,
      purchased: item.purchased === 1,
    }));
  } catch (error) {
    console.error('Error fetching items:', error);
    throw error;
  }
};

export const addItemToDb = async (item) => {
  if (!db || !dbInitialized) {
    await initDatabase();
  }

  try {
    await db.runAsync(
      `INSERT INTO items (id, name, price, description, image, purchased, listId, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        item.id,
        item.name,
        item.price,
        item.description || '',
        item.image || '',
        item.purchased ? 1 : 0,
        item.listId || null,
        item.createdAt || new Date().toISOString(),
        item.updatedAt || new Date().toISOString(),
      ]
    );
    return { insertId: item.id };
  } catch (error) {
    console.error('Error adding item:', error);
    throw error;
  }
};

export const updateItemInDb = async (id, item) => {
  if (!db || !dbInitialized) {
    await initDatabase();
  }

  try {
    await db.runAsync(
      `UPDATE items 
       SET name = ?, price = ?, description = ?, image = ?, purchased = ?, listId = ?, updatedAt = ?
       WHERE id = ?;`,
      [
        item.name,
        item.price,
        item.description || '',
        item.image || '',
        item.purchased ? 1 : 0,
        item.listId || null,
        item.updatedAt || new Date().toISOString(),
        id,
      ]
    );
    return { rowsAffected: 1 };
  } catch (error) {
    console.error('Error updating item:', error);
    throw error;
  }
};

export const deleteItemFromDb = async (id) => {
  if (!db || !dbInitialized) {
    await initDatabase();
  }

  try {
    await db.runAsync('DELETE FROM items WHERE id = ?;', [id]);
    return { rowsAffected: 1 };
  } catch (error) {
    console.error('Error deleting item:', error);
    throw error;
  }
};

export const getLists = async () => {
  if (!db || !dbInitialized) {
    await initDatabase();
  }

  try {
    const result = await db.getAllAsync('SELECT * FROM lists ORDER BY createdAt DESC;');
    return result;
  } catch (error) {
    console.error('Error fetching lists:', error);
    throw error;
  }
};

export const addListToDb = async (list) => {
  if (!db || !dbInitialized) {
    await initDatabase();
  }

  try {
    await db.runAsync(
      `INSERT INTO lists (id, name, color, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?);`,
      [
        list.id,
        list.name,
        list.color || '#007AFF',
        list.createdAt || new Date().toISOString(),
        list.updatedAt || new Date().toISOString(),
      ]
    );
    return { insertId: list.id };
  } catch (error) {
    console.error('Error adding list:', error);
    throw error;
  }
};

export const updateListInDb = async (id, list) => {
  if (!db || !dbInitialized) {
    await initDatabase();
  }

  try {
    await db.runAsync(
      `UPDATE lists 
       SET name = ?, color = ?, updatedAt = ?
       WHERE id = ?;`,
      [
        list.name,
        list.color || '#007AFF',
        list.updatedAt || new Date().toISOString(),
        id,
      ]
    );
    return { rowsAffected: 1 };
  } catch (error) {
    console.error('Error updating list:', error);
    throw error;
  }
};

export const deleteListFromDb = async (id) => {
  if (!db || !dbInitialized) {
    await initDatabase();
  }

  try {
    // First, remove listId from items that belong to this list
    await db.runAsync('UPDATE items SET listId = NULL WHERE listId = ?;', [id]);
    // Then delete the list
    await db.runAsync('DELETE FROM lists WHERE id = ?;', [id]);
    return { rowsAffected: 1 };
  } catch (error) {
    console.error('Error deleting list:', error);
    throw error;
  }
};
