import type { Camera, CameraApiResponse } from '@/types';
import { cameraCache } from './storage';

// Pattaya IOC Camera API
const API_URL = 'https://storage.ioc.pattaya.go.th/data/camera.json';

/**
 * Transform API response to our Camera format
 */
function transformCamera(raw: CameraApiResponse): Camera {
  return {
    id: raw.id,
    name: raw.name,
    lat: raw.location.lat,
    lng: raw.location.lng,
    streamUrl: raw.streamUrl,
    roles: raw.roles,
  };
}

/**
 * Fetch cameras from API with caching
 * Returns cached data if available and fresh
 * Falls back to stale cache on network error
 */
export async function fetchCameras(): Promise<Camera[]> {
  // Try fresh cache first
  const cached = cameraCache.get();
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(API_URL);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const rawCameras: CameraApiResponse[] = await response.json();
    const cameras = rawCameras.map(transformCamera);
    
    cameraCache.set(cameras);
    return cameras;
  } catch (error) {
    // Fallback to stale cache on error
    const stale = cameraCache.getStale();
    if (stale) {
      console.warn('Using stale cache due to API error:', error);
      return stale;
    }
    
    throw error;
  }
}

/**
 * Clear camera cache
 */
export function clearCameraCache(): void {
  cameraCache.clear();
}

/**
 * Check if we have any cached data (fresh or stale)
 */
export function hasCachedCameras(): boolean {
  return cameraCache.has();
}
