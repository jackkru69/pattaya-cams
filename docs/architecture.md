---
stepsCompleted: [1, 2, 3, 4, 5]
inputDocuments:
  - docs/prd.md
  - docs/ux-design-specification.md
workflowType: 'architecture'
lastStep: 5
project_name: 'thapattayai-cams'
user_name: 'Jackkru69'
date: '2025-12-14'
status: 'complete'
---

# Architecture Decision Document - pattaya-cams

**Author:** Jackkru69
**Date:** 2025-12-14

---

## Executive Summary

Pattaya-cams — персональное медиа-приложение для просмотра городских камер Паттайи. Архитектура оптимизирована для dual-platform (Android Mobile + TV) с единым codebase на Tauri 2 + Vue 3 + TypeScript.

**Ключевые архитектурные принципы:**
- TV-first, Mobile-ready — проектируем для D-pad, адаптируем для touch
- Single codebase — один код для Mobile и TV с адаптивным UI
- Offline-first — кэширование для быстрого старта
- Performance-focused — <1s preview, <3s stream switch

---

## Technology Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Framework** | Tauri 2 | Cross-platform, lightweight, Rust backend |
| **Frontend** | Vue 3 + TypeScript | Composition API, type safety |
| **State** | Pinia | Official Vue store, TS support |
| **Build** | Vite | Fast HMR, optimized builds |
| **Map** | Leaflet | Lightweight, free, good docs |
| **Video** | hls.js | HLS streaming in WebView |
| **Styling** | CSS Custom Properties | Theming, platform adaptation |

### Dependencies (to add)

```json
{
  "dependencies": {
    "pinia": "^2.1.0",
    "hls.js": "^1.5.0",
    "leaflet": "^1.9.0",
    "@vueuse/core": "^10.0.0"
  },
  "devDependencies": {
    "@types/leaflet": "^1.9.0"
  }
}
```

---

## Architecture Decision Records

### ADR-001: State Management — Pinia

**Status:** Accepted

**Context:** Need to manage cameras, favorites, current view, focus state across components.

**Decision:** Use Pinia for global state management.

**Rationale:**
- Official Vue 3 state management solution
- Excellent TypeScript support
- DevTools integration
- Simple localStorage persistence via plugin

**Stores:**
- `useCameraStore` — camera list, loading state, selected camera
- `useFavoritesStore` — favorite IDs, persisted to localStorage
- `useSettingsStore` — view mode, filter state, map position

---

### ADR-002: Map Library — Leaflet

**Status:** Accepted

**Context:** Need interactive map with markers and point-to-point navigation for TV.

**Decision:** Use Leaflet with OpenStreetMap tiles.

**Rationale:**
- Lightweight (~40KB gzipped)
- Free, no API key required
- Well-documented, mature ecosystem
- Point-to-point navigation implementable via sorted markers array

**Implementation:**
```typescript
// Sort markers for D-pad navigation
const sortedMarkers = computed(() => 
  markers.value.sort((a, b) => {
    const latDiff = b.lat - a.lat; // North to South
    if (Math.abs(latDiff) > 0.001) return latDiff;
    return a.lng - b.lng; // West to East
  })
);
```

---

### ADR-003: Video Player — hls.js

**Status:** Accepted

**Context:** Need to play HLS (.m3u8) streams in Tauri WebView.

**Decision:** Use hls.js for HLS playback.

**Rationale:**
- Industry standard for HLS in browsers
- Lightweight, focused on HLS only
- Works reliably in WebView
- Adaptive bitrate support

**Implementation:**
```typescript
// composables/useHlsPlayer.ts
export function useHlsPlayer(videoRef: Ref<HTMLVideoElement | null>) {
  const hls = ref<Hls | null>(null);
  
  const loadStream = (url: string) => {
    if (Hls.isSupported()) {
      hls.value = new Hls({ enableWorker: false });
      hls.value.loadSource(url);
      hls.value.attachMedia(videoRef.value!);
    } else if (videoRef.value?.canPlayType('application/vnd.apple.mpegurl')) {
      videoRef.value.src = url;
    }
  };
  
  const destroy = () => {
    hls.value?.destroy();
    hls.value = null;
  };
  
  return { loadStream, destroy };
}
```

---

### ADR-004: Platform Detection

**Status:** Accepted

**Context:** Need to detect Mobile vs TV for adaptive UI and input handling.

**Decision:** Composable-based detection using media queries and touch capability.

**Implementation:**
```typescript
// composables/usePlatform.ts
export function usePlatform() {
  const isTV = computed(() => {
    // Large screen + no touch = TV
    const isLargeScreen = window.matchMedia('(min-width: 960px)').matches;
    const hasNoTouch = !('ontouchstart' in window);
    return isLargeScreen && hasNoTouch;
  });
  
  const isMobile = computed(() => !isTV.value);
  
  return { isTV, isMobile };
}
```

**CSS Adaptation:**
```css
:root {
  --grid-columns: 2;
  --card-gap: 16px;
  --safe-margin: 16px;
}

@media (min-width: 960px) {
  :root {
    --grid-columns: 4;
    --card-gap: 24px;
    --safe-margin: 48px; /* TV overscan */
  }
}
```

---

### ADR-005: Focus Management

**Status:** Accepted

**Context:** TV navigation requires programmatic focus control in grid and map.

**Decision:** Custom `useFocusGrid` composable for grid navigation.

**Implementation:**
```typescript
// composables/useFocusGrid.ts
export function useFocusGrid<T>(options: {
  items: Ref<T[]>;
  columns: Ref<number>;
  onFocus?: (item: T, index: number) => void;
  onSelect?: (item: T, index: number) => void;
}) {
  const focusIndex = ref(0);
  
  const handleKeydown = (e: KeyboardEvent) => {
    const cols = options.columns.value;
    const len = options.items.value.length;
    
    switch (e.key) {
      case 'ArrowLeft':
        focusIndex.value = Math.max(0, focusIndex.value - 1);
        break;
      case 'ArrowRight':
        focusIndex.value = Math.min(len - 1, focusIndex.value + 1);
        break;
      case 'ArrowUp':
        focusIndex.value = Math.max(0, focusIndex.value - cols);
        break;
      case 'ArrowDown':
        focusIndex.value = Math.min(len - 1, focusIndex.value + cols);
        break;
      case 'Enter':
        options.onSelect?.(options.items.value[focusIndex.value], focusIndex.value);
        break;
    }
    
    options.onFocus?.(options.items.value[focusIndex.value], focusIndex.value);
  };
  
  onMounted(() => window.addEventListener('keydown', handleKeydown));
  onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
  
  return { focusIndex };
}
```

---

### ADR-006: Data Caching

**Status:** Accepted

**Context:** Need offline quick start and cached data when network unavailable.

**Decision:** localStorage with TTL for camera list cache.

**Implementation:**
```typescript
// services/storage.ts
const CACHE_TTL = 3600000; // 1 hour

export const cameraCache = {
  set(cameras: Camera[]): void {
    localStorage.setItem('cameras_cache', JSON.stringify({
      data: cameras,
      timestamp: Date.now()
    }));
  },
  
  get(): Camera[] | null {
    const raw = localStorage.getItem('cameras_cache');
    if (!raw) return null;
    
    const { data, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp > CACHE_TTL) return null;
    
    return data;
  },
  
  getStale(): Camera[] | null {
    const raw = localStorage.getItem('cameras_cache');
    if (!raw) return null;
    return JSON.parse(raw).data;
  }
};

export const favoritesStorage = {
  get(): string[] {
    return JSON.parse(localStorage.getItem('favorites') || '[]');
  },
  set(ids: string[]): void {
    localStorage.setItem('favorites', JSON.stringify(ids));
  }
};
```

---

### ADR-007: Preview Throttling

**Status:** Accepted

**Context:** Focus-preview should not overload system during rapid navigation.

**Decision:** 300ms debounce + single active preview.

**Implementation:**
```typescript
// composables/usePreview.ts
import { useDebounceFn } from '@vueuse/core';

export function usePreview() {
  const activePreviewId = ref<string | null>(null);
  const hlsInstance = ref<Hls | null>(null);
  
  const startPreview = useDebounceFn((cameraId: string, streamUrl: string) => {
    stopPreview();
    activePreviewId.value = cameraId;
    // Initialize HLS for preview element
  }, 300);
  
  const stopPreview = () => {
    hlsInstance.value?.destroy();
    hlsInstance.value = null;
    activePreviewId.value = null;
  };
  
  return { activePreviewId, startPreview, stopPreview };
}
```

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Android Device                        │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                     Tauri Runtime                        ││
│  │  ┌─────────────────────────────────────────────────────┐││
│  │  │                    WebView                          │││
│  │  │  ┌───────────────────────────────────────────────┐  │││
│  │  │  │              Vue 3 Application                │  │││
│  │  │  │  ┌─────────┐  ┌─────────┐  ┌──────────────┐   │  │││
│  │  │  │  │ Pinia   │  │ Router  │  │ Composables  │   │  │││
│  │  │  │  │ Stores  │  │ (views) │  │ (logic)      │   │  │││
│  │  │  │  └────┬────┘  └────┬────┘  └──────┬───────┘   │  │││
│  │  │  │       └────────────┼──────────────┘           │  │││
│  │  │  │                    ▼                          │  │││
│  │  │  │  ┌─────────────────────────────────────────┐  │  │││
│  │  │  │  │            Components                   │  │  │││
│  │  │  │  │  CameraGrid │ MapView │ VideoPlayer     │  │  │││
│  │  │  │  └─────────────────────────────────────────┘  │  │││
│  │  │  └───────────────────────────────────────────────┘  │││
│  │  └─────────────────────────────────────────────────────┘││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼ HTTPS
                    ┌─────────────────┐
                    │  Pattaya IOC    │
                    │  Camera API     │
                    │  (HLS Streams)  │
                    └─────────────────┘
```

### Component Architecture

```
App.vue
├── AppHeader.vue
│   ├── ViewToggle.vue (List ↔ Map)
│   └── FilterToggle.vue (All ↔ Favorites)
│
├── ListView.vue (v-if="viewMode === 'list'")
│   └── CameraGrid.vue
│       └── CameraCard.vue (× N)
│           ├── VideoPreview.vue (when focused)
│           └── FavoriteButton.vue
│
├── MapView.vue (v-if="viewMode === 'map'")
│   ├── LeafletMap.vue
│   │   └── CameraMarker.vue (× N)
│   └── PreviewCard.vue (bottom sheet / side panel)
│
└── FullscreenPlayer.vue (teleport to body)
    ├── HlsVideo.vue
    └── PlayerOverlay.vue
        ├── BackButton.vue
        ├── CameraInfo.vue
        └── FavoriteButton.vue
```

### Data Flow

```
┌──────────────┐     fetch      ┌──────────────┐
│   API        │ ◄───────────── │  useCameras  │
│   Service    │ ───────────► │  composable  │
└──────────────┘    cameras     └──────┬───────┘
                                       │
                    ┌──────────────────┼──────────────────┐
                    ▼                  ▼                  ▼
             ┌────────────┐    ┌────────────┐    ┌────────────┐
             │ CameraStore│    │ CameraGrid │    │  MapView   │
             │  (Pinia)   │    │            │    │            │
             └────────────┘    └────────────┘    └────────────┘
                    │
                    ▼
             ┌────────────┐
             │ localStorage│
             │   Cache    │
             └────────────┘
```

---

## Folder Structure

```
src/
├── components/
│   ├── camera/
│   │   ├── CameraCard.vue
│   │   ├── CameraGrid.vue
│   │   └── VideoPreview.vue
│   ├── map/
│   │   ├── MapView.vue
│   │   ├── CameraMarker.vue
│   │   └── PreviewCard.vue
│   ├── player/
│   │   ├── FullscreenPlayer.vue
│   │   ├── HlsVideo.vue
│   │   └── PlayerOverlay.vue
│   └── common/
│       ├── AppHeader.vue
│       ├── ViewToggle.vue
│       ├── FilterToggle.vue
│       ├── FavoriteButton.vue
│       └── LoadingSpinner.vue
│
├── composables/
│   ├── useCameras.ts
│   ├── useFavorites.ts
│   ├── useFocusGrid.ts
│   ├── useFocusMap.ts
│   ├── useHlsPlayer.ts
│   ├── usePlatform.ts
│   └── usePreview.ts
│
├── stores/
│   ├── cameras.ts
│   ├── favorites.ts
│   └── settings.ts
│
├── services/
│   ├── api.ts
│   └── storage.ts
│
├── types/
│   └── index.ts
│
├── styles/
│   ├── variables.css
│   ├── global.css
│   └── tv.css
│
├── App.vue
└── main.ts
```

---

## API Integration

### Camera API Interface

```typescript
// types/index.ts
export interface Camera {
  id: string;
  name: string;
  lat: number;
  lng: number;
  streamUrl: string;    // HLS .m3u8 URL
  thumbnail?: string;   // Static preview image
  role?: string;        // Area/district grouping
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  error?: string;
}
```

### API Service

```typescript
// services/api.ts
const API_BASE = 'https://api.example.com'; // Replace with actual API

export async function fetchCameras(): Promise<Camera[]> {
  const cached = cameraCache.get();
  if (cached) return cached;
  
  try {
    const response = await fetch(`${API_BASE}/cameras`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const cameras = await response.json();
    cameraCache.set(cameras);
    return cameras;
  } catch (error) {
    // Return stale cache on error
    const stale = cameraCache.getStale();
    if (stale) return stale;
    throw error;
  }
}
```

---

## Performance Considerations

### Metrics Targets (from PRD)

| Metric | Target | Strategy |
|--------|--------|----------|
| Cold start | <5s | Cache camera list, lazy load map |
| Focus preview | <1s | Debounce 300ms, preload HLS manifest |
| Stream switch | <3s | Keep HLS instance warm |
| Navigation | <100ms | CSS transitions, no JS blocking |

### Optimization Strategies

1. **Lazy Loading**
   - Map tiles loaded on demand
   - Camera thumbnails via Intersection Observer
   - HLS manifest prefetch on focus

2. **Memory Management**
   - Max 1 preview + 1 fullscreen HLS instance
   - Destroy HLS on component unmount
   - Clear thumbnail cache on low memory

3. **Render Performance**
   - `v-memo` for camera cards
   - `will-change: transform` for focused cards
   - Virtual scrolling if >100 cameras

---

## Security Considerations

### Tauri Security

```json
// tauri.conf.json
{
  "app": {
    "security": {
      "csp": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https://*.tile.openstreetmap.org data:; media-src https:; connect-src https:"
    }
  }
}
```

### Data Security

- No sensitive data stored (public camera streams)
- Favorites stored locally only
- No authentication required
- HTTPS only for API calls

---

## Testing Strategy

### Unit Tests
- Composables: `useFocusGrid`, `usePreview`, `useFavorites`
- Stores: Pinia store actions
- Services: API with mocked responses

### Component Tests
- `CameraCard` — states (default, focused, favorite, error)
- `CameraGrid` — keyboard navigation
- `VideoPreview` — HLS loading states

### E2E Tests
- Browse cameras flow
- Add/remove favorite
- View switch (list ↔ map)
- Fullscreen playback

---

## Deployment

### Build Commands

```bash
# Development
yarn tauri dev

# Android APK
yarn tauri android build

# Debug APK
yarn tauri android build --debug
```

### Android Configuration

```xml
<!-- src-tauri/gen/android/app/src/main/AndroidManifest.xml -->
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

<uses-feature android:name="android.software.leanback" android:required="false" />
<uses-feature android:name="android.hardware.touchscreen" android:required="false" />
```

---

## Risk Mitigation

| Risk | Probability | Mitigation |
|------|-------------|------------|
| HLS in WebView issues | Medium | Test on real devices early, hls.js fallback |
| D-pad map navigation | Medium | Point-to-point sorted markers |
| Preview performance | Low | Aggressive throttling, single instance |
| API unavailability | Low | Stale cache fallback, retry logic |

---

## Implementation Priorities

### Phase 1: Core Infrastructure
1. Project setup (Pinia, hls.js, Leaflet)
2. API service + caching
3. Camera store
4. Platform detection

### Phase 2: List View
1. CameraGrid component
2. CameraCard with states
3. Focus navigation (useFocusGrid)
4. Focus preview

### Phase 3: Player
1. FullscreenPlayer
2. HLS integration
3. Player overlay with auto-hide
4. Favorites toggle

### Phase 4: Map View
1. Leaflet integration
2. Camera markers
3. Point-to-point navigation
4. Preview card

### Phase 5: Polish
1. Offline handling
2. Error states
3. Loading states
4. Transitions & animations
