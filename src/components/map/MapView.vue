<script setup lang="ts">
import { ref, shallowRef, computed, watch, onMounted, onUnmounted } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Camera } from '@/types';
import { useFavoritesStore, useSettingsStore } from '@/stores';
import { usePlatform } from '@/composables';
import { mapPositionStorage } from '@/services/storage';
import PreviewCard from './PreviewCard.vue';

const props = defineProps<{
  cameras: Camera[];
}>();

const emit = defineEmits<{
  'open-player': [camera: Camera];
}>();

const favoritesStore = useFavoritesStore();
const settingsStore = useSettingsStore();
const { isTV } = usePlatform();

const mapContainer = ref<HTMLElement | null>(null);
const map = shallowRef<L.Map | null>(null);
const markers = shallowRef<L.Marker[]>([]);
const selectedCamera = ref<Camera | null>(null);
const focusedMarkerIndex = ref(0);

// Pattaya center
const DEFAULT_CENTER: L.LatLngExpression = [12.9236, 100.8825];
const DEFAULT_ZOOM = 14;

// Filter cameras
const displayedCameras = computed(() => {
  if (settingsStore.filterMode === 'favorites') {
    return props.cameras.filter((c) => favoritesStore.isFavorite(c.id));
  }
  return props.cameras;
});

// Sort cameras for D-pad navigation (North to South, West to East)
const sortedCameras = computed(() => {
  return [...displayedCameras.value].sort((a, b) => {
    const latDiff = b.lat - a.lat;
    if (Math.abs(latDiff) > 0.001) return latDiff;
    return a.lng - b.lng;
  });
});

// Create marker icon
function createMarkerIcon(isFavorite: boolean, isFocused: boolean) {
  const color = isFocused ? '#1db954' : isFavorite ? '#ff6b6b' : '#b3b3b3';
  const size = isFocused ? 40 : 32;
  
  return L.divIcon({
    className: 'camera-marker',
    html: `<div style="
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: ${isFocused ? 18 : 14}px;
      transition: all 0.15s ease;
    ">${isFavorite ? '♥' : '📷'}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

// Initialize map
function initMap() {
  if (!mapContainer.value) return;

  const savedPosition = mapPositionStorage.get();
  const center = savedPosition?.center || DEFAULT_CENTER;
  const zoom = savedPosition?.zoom || DEFAULT_ZOOM;

  map.value = L.map(mapContainer.value, {
    center,
    zoom,
    zoomControl: !isTV.value,
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
  }).addTo(map.value);

  // Save position on move
  map.value.on('moveend', () => {
    if (!map.value) return;
    const center = map.value.getCenter();
    mapPositionStorage.set({
      center: [center.lat, center.lng],
      zoom: map.value.getZoom(),
    });
  });
}

// Update markers
function updateMarkers() {
  if (!map.value) return;

  // Clear existing markers
  markers.value.forEach((m) => m.remove());
  markers.value = [];

  // Create new markers
  sortedCameras.value.forEach((camera, index) => {
    const isFavorite = favoritesStore.isFavorite(camera.id);
    const isFocused = isTV.value && index === focusedMarkerIndex.value;
    
    const marker = L.marker([camera.lat, camera.lng], {
      icon: createMarkerIcon(isFavorite, isFocused),
    });

    marker.on('click', () => {
      selectedCamera.value = camera;
      if (isTV.value) {
        focusedMarkerIndex.value = index;
      }
    });

    marker.addTo(map.value!);
    markers.value.push(marker);
  });
}

// Focus marker (TV navigation)
function focusMarker(index: number) {
  if (index < 0 || index >= sortedCameras.value.length) return;
  
  focusedMarkerIndex.value = index;
  const camera = sortedCameras.value[index];
  
  if (map.value) {
    map.value.panTo([camera.lat, camera.lng]);
  }
  
  selectedCamera.value = camera;
  updateMarkers();
}

// D-pad navigation
function handleKeydown(e: KeyboardEvent) {
  if (!isTV.value || sortedCameras.value.length === 0) return;

  const current = sortedCameras.value[focusedMarkerIndex.value];
  if (!current) return;

  let nextIndex = focusedMarkerIndex.value;

  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      e.preventDefault();
      nextIndex = Math.min(focusedMarkerIndex.value + 1, sortedCameras.value.length - 1);
      break;
    case 'ArrowLeft':
    case 'ArrowUp':
      e.preventDefault();
      nextIndex = Math.max(focusedMarkerIndex.value - 1, 0);
      break;
    case 'Enter':
      e.preventDefault();
      if (selectedCamera.value) {
        emit('open-player', selectedCamera.value);
      }
      break;
    case 'Escape':
    case 'Backspace':
      e.preventDefault();
      selectedCamera.value = null;
      break;
  }

  if (nextIndex !== focusedMarkerIndex.value) {
    focusMarker(nextIndex);
  }
}

function handleOpenPlayer() {
  if (selectedCamera.value) {
    emit('open-player', selectedCamera.value);
  }
}

function handleClosePreview() {
  selectedCamera.value = null;
}

// Watch for camera changes
watch(
  () => [displayedCameras.value, favoritesStore.favoriteIds] as const,
  () => {
    updateMarkers();
  },
  { deep: true }
);

onMounted(() => {
  initMap();
  updateMarkers();

  // For TV mode, focus first marker but don't show preview automatically
  if (isTV.value && sortedCameras.value.length > 0) {
    focusedMarkerIndex.value = 0;
    const camera = sortedCameras.value[0];
    if (map.value) {
      map.value.panTo([camera.lat, camera.lng]);
    }
    updateMarkers();
    // Don't set selectedCamera - user must press Enter to show preview
  }

  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  map.value?.remove();
});
</script>

<template>
  <div class="map-view" :class="{ 'is-tv': isTV }">
    <div ref="mapContainer" class="map-container" />
    
    <PreviewCard
      v-if="selectedCamera"
      :camera="selectedCamera"
      :is-tv="isTV"
      @open="handleOpenPlayer"
      @close="handleClosePreview"
    />
  </div>
</template>

<style scoped>
.map-view {
  position: relative;
  width: 100%;
  height: calc(100vh - 70px);
}

.map-container {
  width: 100%;
  height: 100%;
}

/* Override leaflet styles for dark theme */
:deep(.leaflet-container) {
  background: var(--bg-primary, #121212);
}

:deep(.leaflet-control-zoom) {
  border: none !important;
}

:deep(.leaflet-control-zoom a) {
  background: var(--bg-secondary, #1e1e1e) !important;
  color: var(--text-primary, #ffffff) !important;
  border: none !important;
}

:deep(.leaflet-control-zoom a:hover) {
  background: var(--bg-elevated, #2d2d2d) !important;
}
</style>
