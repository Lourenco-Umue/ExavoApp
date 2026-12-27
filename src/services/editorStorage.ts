import { EditorProject } from '../data/editorTypes';

const DB_NAME = 'exavo_graphic_studio_db';
const DB_VERSION = 1;
const STORE_NAME = 'projects';
const LS_FALLBACK_KEY = 'exavo_graphic_studio_projects_v1';

function openDatabase(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      resolve(null);
      return;
    }
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function listProjects(): Promise<EditorProject[]> {
  const db = await openDatabase();
  if (db) {
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => {
          const items = (req.result as EditorProject[]) || [];
          items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
          resolve(items);
        };
        req.onerror = () => resolve(readLocalStorageFallback());
      } catch {
        resolve(readLocalStorageFallback());
      }
    });
  }
  return readLocalStorageFallback();
}

export async function saveProject(project: EditorProject): Promise<void> {
  const normalized: EditorProject = {
    ...project,
    updatedAt: new Date().toISOString(),
  };
  const db = await openDatabase();
  if (db) {
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(normalized);
        tx.oncomplete = () => resolve();
        tx.onerror = () => {
          writeLocalStorageFallback(normalized);
          resolve();
        };
      } catch {
        writeLocalStorageFallback(normalized);
        resolve();
      }
    });
  }
  writeLocalStorageFallback(normalized);
}

export async function deleteProject(id: string): Promise<void> {
  const db = await openDatabase();
  if (db) {
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => {
          deleteLocalStorageFallback(id);
          resolve();
        };
      } catch {
        deleteLocalStorageFallback(id);
        resolve();
      }
    });
  }
  deleteLocalStorageFallback(id);
}

function readLocalStorageFallback(): EditorProject[] {
  try {
    const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as EditorProject[];
    return parsed.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch {
    return [];
  }
}

function writeLocalStorageFallback(project: EditorProject): void {
  try {
    const existing = readLocalStorageFallback().filter((p) => p.id !== project.id);
    window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify([project, ...existing]));
  } catch {
    // quota exceeded silently ignored in fallback
  }
}

function deleteLocalStorageFallback(id: string): void {
  try {
    const existing = readLocalStorageFallback().filter((p) => p.id !== id);
    window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(existing));
  } catch {
    // ignored
  }
}
