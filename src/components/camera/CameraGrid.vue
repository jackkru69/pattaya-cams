<script setup lang="ts">
import { computed } from 'vue';
import type { Camera } from '@/types';
import { useFavoritesStore, useSettingsStore } from '@/stores';
import { usePlatform, usePreview } from '@/composables';
import CameraCard from './CameraCard.vue';
import VideoPreview from './VideoPreview.vue';

const props = defineProps<{
  cameras: Camera[];
  focusIndex?: number;
}>();

const emit = defineEmits<{
  select: [camera: Camera];
  focus: [camera: Camera, index: number];
}>();

const favoritesStore = useFavoritesStore();
const settingsStore = useSettingsStore();
const { gridColumns, isTV } = usePlatform();
const { activePreviewId, startPreview, stopPreview } = usePreview();

// Sort cameras: favorites first, then apply filter
const sortedCameras = computed(() => {
  let result = [...props.cameras];

  // Sort favorites to top
  result.sort((a, b) => {
    const aFav = favoritesStore.isFavorite(a.id) ? 0 : 1;
    const bFav = favoritesStore.isFavorite(b.id) ? 0 : 1;
    return aFav - bFav;
  });

  // Apply filter if set to favorites only
  if (settingsStore.filterMode === 'favorites') {
    result = result.filter((c) => favoritesStore.isFavorite(c.id));
  }

  return result;
});

function handleSelect(camera: Camera) {
  emit('select', camera);
}

function handleFocus(camera: Camera, index: number) {
  console.log('Focus on camera:', camera.name);
  startPreview(camera.id, camera.streamUrl);
  emit('focus', camera, index);
}

function handleBlur(_camera: Camera) {
  stopPreview();
}

function isPreviewActive(cameraId: string): boolean {
  return activePreviewId.value === cameraId;
}
</script>

<template>
  <div 
    class="camera-grid" 
    :class="{ 'is-tv': isTV }"
    :style="{ '--grid-columns': gridColumns }"
  >
    <CameraCard
      v-for="(camera, index) in sortedCameras"
      :key="camera.id"
      :camera="camera"
      :is-focused="focusIndex === index"
      :show-preview="isPreviewActive(camera.id)"
      @select="handleSelect"
      @focus="handleFocus(camera, index)"
      @blur="handleBlur(camera)"
    >
      <template #preview>
        <VideoPreview
          v-if="isPreviewActive(camera.id)"
          :stream-url="camera.streamUrl"
          :active="true"
        />
      </template>
    </CameraCard>

    <!-- Empty state -->
    <div v-if="sortedCameras.length === 0" class="empty-state">
      <p v-if="settingsStore.filterMode === 'favorites'">
        Нет избранных камер
      </p>
      <p v-else>Камеры не найдены</p>
    </div>
  </div>
</template>

<style scoped>
.camera-grid {
  display: grid;
  grid-template-columns: repeat(var(--grid-columns, 2), 1fr);
  gap: var(--card-gap, 16px);
  padding: var(--safe-margin, 16px);
}

.camera-grid.is-tv {
  --card-gap: 24px;
  --safe-margin: 48px;
}

.empty-state {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: var(--text-secondary, #b3b3b3);
  font-size: 18px;
}

@media (min-width: 960px) {
  .empty-state {
    font-size: 24px;
    min-height: 300px;
  }
}
</style>
