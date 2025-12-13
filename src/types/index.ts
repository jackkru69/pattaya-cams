// Camera entity from Pattaya IOC API
export interface Camera {
  id: string;
  name: string;
  lat: number;
  lng: number;
  streamUrl: string;
  thumbnail?: string;
  roles?: string[];
}

// Raw API response format
export interface CameraApiResponse {
  id: string;
  name: string;
  roles: string[];
  location: {
    lat: number;
    lng: number;
  };
  streamUrl: string;
}

// View modes
export type ViewMode = 'list' | 'map';
export type FilterMode = 'all' | 'favorites';

// Store types
export interface CameraState {
  cameras: Camera[];
  loading: boolean;
  error: string | null;
  selectedCamera: Camera | null;
}

export interface FavoritesState {
  favoriteIds: string[];
}

export interface SettingsState {
  viewMode: ViewMode;
  filterMode: FilterMode;
}

// Cache types
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

// Map position
export interface MapPosition {
  center: [number, number];
  zoom: number;
}
