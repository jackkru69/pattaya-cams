import { ref } from 'vue';
import Hls from 'hls.js';
import { getProxiedStreamUrl, isProxyAvailable } from '@/utils';

const SNAPSHOT_CACHE_KEY = 'camera_snapshots';
const SNAPSHOT_TTL = 86400000; // 24 hours

interface SnapshotCache {
  [cameraId: string]: {
    dataUrl: string;
    timestamp: number;
  };
}

// In-memory cache
const snapshotCache = ref<SnapshotCache>({});
const loadingSnapshots = ref<Set<string>>(new Set());

// Load cache from localStorage
function loadCacheFromStorage(): void {
  try {
    const raw = localStorage.getItem(SNAPSHOT_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SnapshotCache;
      // Filter out expired entries
      const now = Date.now();
      const valid: SnapshotCache = {};
      for (const [id, entry] of Object.entries(parsed)) {
        if (now - entry.timestamp < SNAPSHOT_TTL) {
          valid[id] = entry;
        }
      }
      snapshotCache.value = valid;
    }
  } catch (e) {
    console.warn('Failed to load snapshot cache:', e);
  }
}

// Save cache to localStorage
function saveCacheToStorage(): void {
  try {
    localStorage.setItem(SNAPSHOT_CACHE_KEY, JSON.stringify(snapshotCache.value));
  } catch (e) {
    console.warn('Failed to save snapshot cache:', e);
  }
}

// Initialize cache on load
loadCacheFromStorage();

/**
 * Get cached snapshot for camera
 */
export function getCachedSnapshot(cameraId: string): string | null {
  const entry = snapshotCache.value[cameraId];
  if (entry && Date.now() - entry.timestamp < SNAPSHOT_TTL) {
    return entry.dataUrl;
  }
  return null;
}

/**
 * Check if snapshot is currently loading
 */
export function isSnapshotLoading(cameraId: string): boolean {
  return loadingSnapshots.value.has(cameraId);
}

/**
 * Capture snapshot from HLS stream
 */
export function captureSnapshot(
  cameraId: string,
  streamUrl: string,
  onComplete?: (dataUrl: string | null) => void
): void {
  // Already cached
  if (getCachedSnapshot(cameraId)) {
    onComplete?.(getCachedSnapshot(cameraId));
    return;
  }

  // Already loading
  if (loadingSnapshots.value.has(cameraId)) {
    return;
  }

  // Check if proxy is available (dev mode only)
  if (!isProxyAvailable()) {
    onComplete?.(null);
    return;
  }

  loadingSnapshots.value.add(cameraId);

  // Use proxied URL to bypass CORS
  const proxiedUrl = getProxiedStreamUrl(streamUrl);

  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;

  let hls: Hls | null = null;
  let timeoutId: number;

  const cleanup = () => {
    clearTimeout(timeoutId);
    loadingSnapshots.value.delete(cameraId);
    if (hls) {
      hls.destroy();
    }
    video.pause();
    video.removeAttribute('src');
    video.load();
  };

  const captureFrame = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 320; // Small thumbnail
      canvas.height = 180; // 16:9 aspect ratio
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        
        // Save to cache
        snapshotCache.value[cameraId] = {
          dataUrl,
          timestamp: Date.now(),
        };
        saveCacheToStorage();
        
        onComplete?.(dataUrl);
      }
    } catch (e) {
      console.warn('Failed to capture snapshot:', e);
      onComplete?.(null);
    }
    cleanup();
  };

  // Timeout after 10 seconds
  timeoutId = window.setTimeout(() => {
    console.warn('Snapshot capture timeout:', cameraId);
    cleanup();
    onComplete?.(null);
  }, 10000);

  if (Hls.isSupported()) {
    hls = new Hls({
      enableWorker: false,
      lowLatencyMode: false,
      maxBufferLength: 1,
      maxMaxBufferLength: 2,
    });

    hls.loadSource(proxiedUrl);
    hls.attachMedia(video);

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      video.play().catch(() => {});
    });

    hls.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) {
        cleanup();
        onComplete?.(null);
      }
    });
  } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = proxiedUrl;
    video.play().catch(() => {});
  } else {
    cleanup();
    onComplete?.(null);
    return;
  }

  // Capture when we have data
  video.addEventListener('loadeddata', () => {
    // Wait a bit for a clear frame
    setTimeout(captureFrame, 500);
  });
}

/**
 * Composable for using snapshots
 */
export function useSnapshot() {
  return {
    getCachedSnapshot,
    isSnapshotLoading,
    captureSnapshot,
    snapshotCache,
  };
}
