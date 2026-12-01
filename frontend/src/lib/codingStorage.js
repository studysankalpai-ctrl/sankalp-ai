/**
 * SANKALP AI - Offline Storage for Received Classroom Code Snippets (IndexedDB)
 * Stores shared code scanned via QR so students keep permanent offline access on their phone
 * even after the 2-minute server share link expires.
 */

const DB_NAME = 'SankalpCodingDB';
const DB_VERSION = 1;
const STORE_NAME = 'received_codes';
const LS_FALLBACK_KEY = 'sankalp_received_coding_snippets';

function isIndexedDBAvailable() {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

function openCodingDB() {
  return new Promise((resolve, reject) => {
    if (!isIndexedDBAvailable()) {
      return reject(new Error('IndexedDB not supported'));
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('receivedAt', 'receivedAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function readLsFallback() {
  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLsFallback(items) {
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(items.slice(0, 50)));
  } catch {
    // ignore storage quota failure
  }
}

export async function saveReceivedSharedCode(snippet) {
  if (!snippet || !snippet.code) return null;

  const entry = {
    id: String(snippet.shareCode || `share-${Date.now()}`).toUpperCase(),
    shareCode: String(snippet.shareCode || '').toUpperCase(),
    title: String(snippet.title || '').trim(),
    language: String(snippet.language || 'c').toLowerCase(),
    code: snippet.code,
    customInput: String(snippet.customInput || ''),
    receivedAt: new Date().toISOString(),
  };

  try {
    const db = await openCodingDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(entry);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch {
    const existing = readLsFallback().filter((item) => item.id !== entry.id);
    writeLsFallback([entry, ...existing]);
  }

  return entry;
}

export async function getAllReceivedSharedCodes() {
  try {
    const db = await openCodingDB();
    const list = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    return [...list].sort(
      (a, b) => new Date(b.receivedAt || 0) - new Date(a.receivedAt || 0)
    );
  } catch {
    return readLsFallback();
  }
}

export async function getReceivedSharedCode(id) {
  if (!id) return null;
  const targetId = String(id).trim().toUpperCase();

  try {
    const db = await openCodingDB();
    const hit = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(targetId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (hit) return hit;
  } catch {
    // ignore IndexedDB read error and try localStorage fallback
  }

  return readLsFallback().find((item) => item.id === targetId) || null;
}

export async function deleteReceivedSharedCode(id) {
  if (!id) return;
  try {
    const db = await openCodingDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(String(id));
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch {
    const filtered = readLsFallback().filter((item) => item.id !== String(id));
    writeLsFallback(filtered);
  }
}
