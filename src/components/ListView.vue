<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useCameraStore, useFavoritesStore, useSettingsStore } from '@/stores';
import { usePlatform, useFocusGrid } from '@/composables';
import type { Camera } from '@/types';
import CameraGrid from './camera/CameraGrid.vue';

const emit = defineEmits<{
  'open-player': [camera: Camera];
}>();

const cameraStore = useCameraStore();
const settingsStore = useSettingsStore();
const favoritesStore = useFavoritesStore();

const { cameras, loading, error } = storeToRefs(cameraStore);
const { gridColumns } = usePlatform();

// Sorted and filtered cameras
const displayedCameras = computed(() => {
  let result = [...cameras.value];

  // Sort favorites to top
  result.sort((a, b) => {
    const aFav = favoritesStore.isFavorite(a.id) ? 0 : 1;
    const bFav = favoritesStore.isFavorite(b.id) ? 0 : 1;
    return aFav - bFav;
  });

  // Apply filter
  if (settingsStore.filterMode === 'favorites') {
    result = result.filter((c) => favoritesStore.isFavorite(c.id));
  }

  return result;
});

// Focus navigation for TV
const { focusIndex } = useFocusGrid({
  items: displayedCameras,
  columns: gridColumns,
  onSelect: (camera) => {
    emit('open-player', camera);
  },
});

function handleCameraSelect(camera: Camera) {
  emit('open-player', camera);
}

function handleRetry() {
  cameraStore.loadCameras();
}

onMounted(() => {
  if (cameras.value.length === 0) {
    cameraStore.loadCameras();
  }
});
</script>

<template>
  <div class="list-view">
    <!-- Loading State -->
    <div v-if="loading" class="state-container">
      <div class="loading-spinner">
        <span class="spinner-icon">⏳</span>
        <p>Загрузка камер...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="state-container">
      <div class="error-state">
        <span class="error-icon">⚠️</span>
        <p>{{ error }}</p>
        <button class="retry-btn" @click="handleRetry">
          Повторить
        </button>
      </div>
    </div>

    <!-- Camera Grid -->
    <CameraGrid
      v-else
      :cameras="displayedCameras"
      :focus-index="focusIndex"
      @select="handleCameraSelect"
    />
  </div>
</template>

<style scoped>
.list-view {
  height: 100%;
  background: var(--bg-primary, #121212);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.state-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.loading-spinner,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: var(--text-secondary, #b3b3b3);
}

.spinner-icon,
.error-icon {
  font-size: 48px;
}

.spinner-icon {
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.retry-btn {
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary, #ffffff);
  background: var(--accent, #1db954);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  min-width: 48px;
  min-height: 48px;
}

.retry-btn:hover {
  opacity: 0.9;
}

.retry-btn:focus-visible {
  outline: 2px solid var(--accent, #1db954);
  outline-offset: 4px;
}
</style>
