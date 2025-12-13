import type { Camera, MapPosition } from '@/types';

// ============================================
// Camera Cache (with TTL)
// ============================================

const CAMERA_CACHE_KEY = 'cameras_cache';
const CAMERA_CACHE_TTL = 3600000; // 1 hour

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

export const cameraCache = {
  set(cameras: Camera[]): void {
    const entry: CacheEntry<Camera[]> = {
      data: cameras,
      timestamp: Date.now(),
    };
    localStorage.setItem(CAMERA_CACHE_KEY, JSON.stringify(entry));
  },

  get(): Camera[] | null {
    const raw = localStorage.getItem(CAMERA_CACHE_KEY);
    if (!raw) return null;

    try {
      const entry: CacheEntry<Camera[]> = JSON.parse(raw);
      if (Date.now() - entry.timestamp > CAMERA_CACHE_TTL) {
        return null; // Expired
      }
      return entry.data;
    } catch {
      return null;
    }
  },

  getStale(): Camera[] | null {
    const raw = localStorage.getItem(CAMERA_CACHE_KEY);
    if (!raw) return null;

    try {
      const entry: CacheEntry<Camera[]> = JSON.parse(raw);
      return entry.data;
    } catch {
      return null;
    }
  },

  clear(): void {
    localStorage.removeItem(CAMERA_CACHE_KEY);
  },

  has(): boolean {
    return localStorage.getItem(CAMERA_CACHE_KEY) !== null;
  },
};

// ============================================
// Favorites Storage (persistent, no TTL)
// ============================================

const FAVORITES_KEY = 'favorites';

export const favoritesStorage = {
  get(): string[] {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];

    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  set(ids: string[]): void {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  },

  add(id: string): void {
    const current = this.get();
    if (!current.includes(id)) {
      current.push(id);
      this.set(current);
    }
  },

  remove(id: string): void {
    const current = this.get();
    this.set(current.filter((fid) => fid !== id));
  },

  has(id: string): boolean {
    return this.get().includes(id);
  },

  clear(): void {
    localStorage.removeItem(FAVORITES_KEY);
  },
};

// ============================================
// Map Position Storage (persistent, no TTL)
// ============================================

const MAP_POSITION_KEY = 'map_position';

// Default: Pattaya city center
const DEFAULT_MAP_POSITION: MapPosition = {
  center: [12.9236, 100.8825],
  zoom: 14,
};

export const mapPositionStorage = {
  get(): MapPosition {
    const raw = localStorage.getItem(MAP_POSITION_KEY);
    if (!raw) return DEFAULT_MAP_POSITION;

    try {
      return JSON.parse(raw);
    } catch {
      return DEFAULT_MAP_POSITION;
    }
  },

  set(position: MapPosition): void {
    localStorage.setItem(MAP_POSITION_KEY, JSON.stringify(position));
  },

  setFromCoords(lat: number, lng: number, zoom: number): void {
    this.set({ center: [lat, lng], zoom });
  },

  clear(): void {
    localStorage.removeItem(MAP_POSITION_KEY);
  },
};

// ============================================
// Settings Storage (persistent, no TTL)
// ============================================

const SETTINGS_KEY = 'settings';

interface StoredSettings {
  viewMode?: 'list' | 'map';
  filterMode?: 'all' | 'favorites';
}

export const settingsStorage = {
  get(): StoredSettings {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return {};

    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  },

  set(settings: StoredSettings): void {
    const current = this.get();
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ ...current, ...settings })
    );
  },

  clear(): void {
    localStorage.removeItem(SETTINGS_KEY);
  },
};
