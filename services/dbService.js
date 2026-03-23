import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('miapp.db');

export function initDatabase() {
  db.execSync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS locations (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      latitude  REAL    NOT NULL,
      longitude REAL    NOT NULL,
      accuracy  REAL,
      timestamp TEXT    NOT NULL
    );

    CREATE TABLE IF NOT EXISTS photos (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      uri       TEXT    NOT NULL,
      latitude  REAL,
      longitude REAL,
      timestamp TEXT    NOT NULL
    );
  `);
}

export function saveLocation({ latitude, longitude, accuracy }) {
  const timestamp = new Date().toISOString();
  const result = db.runSync(
    'INSERT INTO locations (latitude, longitude, accuracy, timestamp) VALUES (?, ?, ?, ?)',
    [latitude, longitude, accuracy ?? null, timestamp]
  );
  return result.lastInsertRowId;
}

export function getLocations() {
  return db.getAllSync('SELECT * FROM locations ORDER BY id DESC');
}

export function clearLocations() {
  db.runSync('DELETE FROM locations');
}

export function savePhoto({ uri, latitude, longitude }) {
  const timestamp = new Date().toISOString();
  const result = db.runSync(
    'INSERT INTO photos (uri, latitude, longitude, timestamp) VALUES (?, ?, ?, ?)',
    [uri, latitude ?? null, longitude ?? null, timestamp]
  );
  return result.lastInsertRowId;
}

export function getPhotos() {
  return db.getAllSync('SELECT * FROM photos ORDER BY id DESC');
}

export function clearPhotos() {
  db.runSync('DELETE FROM photos');
}

export function getStats() {
  const locCount = db.getFirstSync('SELECT COUNT(*) as count FROM locations');
  const photoCount = db.getFirstSync('SELECT COUNT(*) as count FROM photos');
  return {
    locations: locCount?.count ?? 0,
    photos: photoCount?.count ?? 0,
  };
}