# Epic 5: Map View

**Epic ID:** E5
**Title:** Map View
**Status:** Draft
**Priority:** P1 - High
**Estimated Effort:** 12-14 story points

---

## Epic Description

Интерактивная карта Паттайи с маркерами камер, point-to-point навигацией для TV, и превью-карточкой при выборе маркера.

## Business Value

Географическая навигация — возможность найти камеру по знакомому месту на карте. Ключевая differentiating feature.

## Dependencies

- E1: Core Infrastructure (Leaflet, platform detection)
- E3: Video Player (fullscreen from map)
- E4: Favorites System (favorite markers, filter)

## Acceptance Criteria

- [ ] Карта показывает все камеры как маркеры
- [ ] Mobile: pan/zoom touch gestures
- [ ] TV: point-to-point D-pad навигация между маркерами
- [ ] При выборе маркера показывается превью-карточка
- [ ] Фильтр избранного работает на карте
- [ ] Последняя позиция карты сохраняется

---

## User Stories

### Story 5.1: Leaflet Map Integration

**ID:** S5.1
**Title:** Интеграция Leaflet карты
**Status:** Draft
**Points:** 3

#### Description

Как пользователь, я хочу видеть интерактивную карту Паттайи, чтобы находить камеры по местоположению.

#### Acceptance Criteria

- [ ] Карта отображается с OpenStreetMap tiles
- [ ] Начальная позиция — центр Паттайи
- [ ] На Mobile работает pan и pinch-zoom
- [ ] На TV карта статична (навигация через маркеры)

#### Technical Notes

```vue
<!-- src/components/map/MapView.vue -->
<template>
  <div class="map-view">
    <div ref="mapContainer" class="map-container" />
    <PreviewCard 
      v-if="selectedCamera" 
      :camera="selectedCamera"
      @open="openFullscreen"
      @close="selectedCamera = null"
    />
  </div>
</template>

<script setup lang="ts">
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const mapContainer = ref<HTMLElement | null>(null);
const map = ref<L.Map | null>(null);

// Pattaya center coordinates
const PATTAYA_CENTER: L.LatLngExpression = [12.9236, 100.8825];
const DEFAULT_ZOOM = 14;

onMounted(() => {
  map.value = L.map(mapContainer.value!, {
    center: PATTAYA_CENTER,
    zoom: DEFAULT_ZOOM,
    zoomControl: !isTV.value, // Hide zoom controls on TV
  });
  
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(map.value);
});
</script>
```

#### Tasks

- [ ] Create MapView.vue component
- [ ] Initialize Leaflet map
- [ ] Set Pattaya as default center
- [ ] Configure for Mobile (touch) and TV (static)
- [ ] Add proper CSS for full-height map

---

### Story 5.2: Camera Markers

**ID:** S5.2
**Title:** Маркеры камер на карте
**Status:** Draft
**Points:** 2

#### Description

Как пользователь, я хочу видеть камеры как маркеры на карте, чтобы понимать их расположение.

#### Acceptance Criteria

- [ ] Каждая камера отображается как маркер
- [ ] Маркер избранной камеры имеет особый стиль
- [ ] При клике на маркер открывается превью
- [ ] Маркеры реагируют на фильтр избранного

#### Technical Notes

```typescript
// src/composables/useMapMarkers.ts
export function useMapMarkers(map: Ref<L.Map | null>, cameras: Ref<Camera[]>) {
  const markers = ref<L.Marker[]>([]);
  
  const createMarker = (camera: Camera) => {
    const icon = L.divIcon({
      className: `camera-marker ${isFavorite(camera.id) ? 'favorite' : ''}`,
      html: isFavorite(camera.id) ? '♥' : '📍',
      iconSize: [32, 32],
    });
    
    return L.marker([camera.lat, camera.lng], { icon })
      .on('click', () => selectCamera(camera));
  };
  
  watch(cameras, (newCameras) => {
    // Clear existing markers
    markers.value.forEach(m => m.remove());
    // Create new markers
    markers.value = newCameras.map(createMarker);
    markers.value.forEach(m => m.addTo(map.value!));
  }, { immediate: true });
  
  return { markers };
}
```

#### UX Reference

- Default marker: Pin icon, secondary color
- Favorite marker: Heart-decorated pin
- Focused marker: Enlarged, primary color, pulse animation

#### Tasks

- [ ] Create useMapMarkers composable
- [ ] Implement marker creation
- [ ] Add favorite marker styling
- [ ] Connect to favorites filter

---

### Story 5.3: Point-to-Point Navigation (TV)

**ID:** S5.3
**Title:** D-pad навигация между маркерами
**Status:** Draft
**Points:** 4

#### Description

Как пользователь TV, я хочу перемещаться между маркерами камер стрелками, чтобы не нужен был touch.

#### Acceptance Criteria

- [ ] Стрелки ←→↑↓ перемещают фокус к ближайшему маркеру
- [ ] Текущий маркер визуально выделен (focus state)
- [ ] Карта автоматически центрируется на focused маркере
- [ ] Enter открывает превью-карточку

#### Technical Notes

```typescript
// src/composables/useFocusMap.ts
export function useFocusMap(
  map: Ref<L.Map | null>,
  cameras: Ref<Camera[]>,
  onSelect: (camera: Camera) => void
) {
  const focusIndex = ref(0);
  
  // Sort markers for navigation (North to South, West to East)
  const sortedCameras = computed(() => 
    [...cameras.value].sort((a, b) => {
      const latDiff = b.lat - a.lat;
      if (Math.abs(latDiff) > 0.001) return latDiff;
      return a.lng - b.lng;
    })
  );
  
  const focusedCamera = computed(() => sortedCameras.value[focusIndex.value]);
  
  const findNearestMarker = (direction: 'left' | 'right' | 'up' | 'down') => {
    const current = focusedCamera.value;
    let best: Camera | null = null;
    let bestDist = Infinity;
    
    sortedCameras.value.forEach((cam, idx) => {
      if (idx === focusIndex.value) return;
      
      const isValidDirection = 
        (direction === 'left' && cam.lng < current.lng) ||
        (direction === 'right' && cam.lng > current.lng) ||
        (direction === 'up' && cam.lat > current.lat) ||
        (direction === 'down' && cam.lat < current.lat);
      
      if (isValidDirection) {
        const dist = Math.hypot(cam.lat - current.lat, cam.lng - current.lng);
        if (dist < bestDist) {
          bestDist = dist;
          best = cam;
        }
      }
    });
    
    return best;
  };
  
  const handleKeydown = (e: KeyboardEvent) => {
    const directionMap: Record<string, 'left' | 'right' | 'up' | 'down'> = {
      ArrowLeft: 'left',
      ArrowRight: 'right', 
      ArrowUp: 'up',
      ArrowDown: 'down'
    };
    
    if (directionMap[e.key]) {
      const nearest = findNearestMarker(directionMap[e.key]);
      if (nearest) {
        focusIndex.value = sortedCameras.value.findIndex(c => c.id === nearest.id);
        map.value?.panTo([nearest.lat, nearest.lng]);
      }
    }
    
    if (e.key === 'Enter') {
      onSelect(focusedCamera.value);
    }
  };
  
  return { focusIndex, focusedCamera, handleKeydown };
}
```

#### Tasks

- [ ] Create useFocusMap composable
- [ ] Implement nearest marker algorithm
- [ ] Add auto-pan on focus change
- [ ] Add visual focus state to markers
- [ ] Test on TV emulator

---

### Story 5.4: Preview Card Component

**ID:** S5.4
**Title:** Превью-карточка камеры
**Status:** Draft
**Points:** 2

#### Description

Как пользователь, я хочу видеть превью камеры при выборе маркера на карте.

#### Acceptance Criteria

- [ ] Карточка появляется при выборе маркера
- [ ] Показывает live preview (если поддерживается)
- [ ] Название камеры и кнопка избранного
- [ ] Кнопка/tap для открытия fullscreen
- [ ] Mobile: bottom sheet, TV: side panel

#### Technical Notes

```vue
<!-- src/components/map/PreviewCard.vue -->
<template>
  <div class="preview-card" :class="{ 'is-tv': isTV }">
    <div class="preview-video">
      <VideoPreview :stream-url="camera.streamUrl" />
    </div>
    <div class="preview-info">
      <h3>{{ camera.name }}</h3>
      <FavoriteButton :camera-id="camera.id" />
    </div>
    <button class="open-fullscreen" @click="$emit('open')">
      {{ isTV ? 'Press OK to Open' : 'Open Fullscreen' }}
    </button>
  </div>
</template>

<style>
/* Mobile: bottom sheet */
.preview-card {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--bg-secondary);
  border-radius: 16px 16px 0 0;
  padding: 16px;
}

/* TV: side panel */
.preview-card.is-tv {
  position: absolute;
  right: var(--safe-margin);
  top: 50%;
  transform: translateY(-50%);
  width: 320px;
  border-radius: 16px;
}
</style>
```

#### UX Reference

- See UX Design: Preview Card (Map) section
- Mobile: Bottom sheet with drag handle
- TV: Side panel, 320px width

#### Tasks

- [ ] Create PreviewCard.vue
- [ ] Implement mobile bottom sheet style
- [ ] Implement TV side panel style
- [ ] Add video preview
- [ ] Connect to fullscreen player

---

### Story 5.5: Map Position Persistence

**ID:** S5.5
**Title:** Сохранение позиции карты
**Status:** Draft
**Points:** 1

#### Description

Как пользователь, я хочу чтобы карта открывалась на последней просмотренной позиции.

#### Acceptance Criteria

- [ ] Позиция и zoom сохраняются в localStorage
- [ ] При открытии карты восстанавливается позиция
- [ ] Если нет сохранённой позиции — центр Паттайи

#### Technical Notes

```typescript
// src/services/storage.ts
export const mapPositionStorage = {
  get(): { center: [number, number]; zoom: number } | null {
    const raw = localStorage.getItem('map_position');
    return raw ? JSON.parse(raw) : null;
  },
  set(center: [number, number], zoom: number): void {
    localStorage.setItem('map_position', JSON.stringify({ center, zoom }));
  }
};

// In MapView.vue
onMounted(() => {
  const saved = mapPositionStorage.get();
  const center = saved?.center || PATTAYA_CENTER;
  const zoom = saved?.zoom || DEFAULT_ZOOM;
  
  map.value = L.map(mapContainer.value!, { center, zoom });
});

// Save on map move
map.value.on('moveend', () => {
  const center = map.value!.getCenter();
  const zoom = map.value!.getZoom();
  mapPositionStorage.set([center.lat, center.lng], zoom);
});
```

#### Tasks

- [ ] Add mapPositionStorage to storage.ts
- [ ] Load saved position on mount
- [ ] Save position on map move
- [ ] Test persistence

---

### Story 5.6: Map Favorites Filter

**ID:** S5.6
**Title:** Фильтр избранного на карте
**Status:** Draft
**Points:** 1

#### Description

Как пользователь, я хочу фильтровать маркеры на карте чтобы видеть только избранные камеры.

#### Acceptance Criteria

- [ ] FilterToggle работает на карте
- [ ] В режиме favorites показываются только маркеры избранных
- [ ] Состояние фильтра общее с List View

#### Technical Notes

```typescript
// In useMapMarkers
const displayedCameras = computed(() => {
  if (settingsStore.filterMode === 'favorites') {
    return cameras.value.filter(c => favoritesStore.isFavorite(c.id));
  }
  return cameras.value;
});
```

#### Tasks

- [ ] Connect filter to map markers
- [ ] Update markers when filter changes
- [ ] Verify shared state with List View

---

## Definition of Done (Epic Level)

- [ ] All stories completed
- [ ] Map displays all cameras correctly
- [ ] Touch navigation works on Mobile
- [ ] Point-to-point D-pad navigation works on TV
- [ ] Preview card shows for selected marker
- [ ] Favorites filter works
- [ ] Map position persists (FR12)
- [ ] Meets NFR5 (smooth pan/zoom)
