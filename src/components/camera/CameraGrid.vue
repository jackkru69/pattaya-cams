<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useVirtualizer } from '@tanstack/vue-virtual';
import { useElementSize } from '@vueuse/core';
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

// Container ref for virtualizer
const containerRef = ref<HTMLElement | null>(null);
const { width: containerWidth } = useElementSize(containerRef);

// Grid layout calculations
// Extra space for hover effect (scale + outline)
const gap = computed(() => isTV.value ? 32 : 24);
const padding = computed(() => isTV.value ? 48 : 16);

// Calculate card dimensions based on container width
const cardWidth = computed(() => {
  if (!containerWidth.value) return 200;
  const availableWidth = containerWidth.value - (padding.value * 2) - (gap.value * (gridColumns.value - 1));
  return availableWidth / gridColumns.value;
});

// Card height = width * 9/16 (aspect ratio) + info section (~60px)
const cardHeight = computed(() => Math.floor(cardWidth.value * 9 / 16) + 60);
const rowHeight = computed(() => cardHeight.value + gap.value);

// Sort cameras: favorites first, then apply filter
const sortedCameras = computed(() => {
  let result = [...props.cameras];

  result.sort((a, b) => {
    const aFav = favoritesStore.isFavorite(a.id) ? 0 : 1;
    const bFav = favoritesStore.isFavorite(b.id) ? 0 : 1;
    return aFav - bFav;
  });

  if (settingsStore.filterMode === 'favorites') {
    result = result.filter((c) => favoritesStore.isFavorite(c.id));
  }

  return result;
});

// Group cameras into rows
const rows = computed(() => {
  const result: Camera[][] = [];
  const cameras = sortedCameras.value;
  const cols = gridColumns.value;

  for (let i = 0; i < cameras.length; i += cols) {
    result.push(cameras.slice(i, i + cols));
  }

  return result;
});

// Virtualizer for rows
const virtualizer = useVirtualizer({
  get count() {
    return rows.value.length;
  },
  getScrollElement: () => containerRef.value,
  estimateSize: () => rowHeight.value,
  overscan: 2,
});

const virtualRows = computed(() => virtualizer.value.getVirtualItems());
const totalHeight = computed(() => virtualizer.value.getTotalSize());

// Recalculate when dimensions change
watch([cardHeight, rows], () => {
  virtualizer.value.measure();
});

function handleSelect(camera: Camera) {
  emit('select', camera);
}

function handleFocus(camera: Camera, rowIndex: number, colIndex: number) {
  const globalIndex = rowIndex * gridColumns.value + colIndex;
  startPreview(camera.id, camera.streamUrl);
  emit('focus', camera, globalIndex);
}

function handleBlur() {
  stopPreview();
}

function isPreviewActive(cameraId: string): boolean {
  return activePreviewId.value === cameraId;
}

function getGlobalIndex(rowIndex: number, colIndex: number): number {
  return rowIndex * gridColumns.value + colIndex;
}
</script>

<template>
  <div
    ref="containerRef"
    class="camera-grid-container"
    :class="{ 'is-tv': isTV }"
  >
    <!-- Empty state -->
    <div v-if="sortedCameras.length === 0" class="empty-state">
      <p v-if="settingsStore.filterMode === 'favorites'">
        Нет избранных камер
      </p>
      <p v-else>Камеры не найдены</p>
    </div>

    <!-- Virtualized grid -->
    <div
      v-else
      class="virtual-list"
      :style="{ height: `${totalHeight}px` }"
    >
      <div
        v-for="virtualRow in virtualRows"
        :key="virtualRow.index"
        class="virtual-row"
        :style="{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: `${virtualRow.size}px`,
          transform: `translateY(${virtualRow.start}px)`,
          padding: `0 ${padding}px`,
          boxSizing: 'border-box',
        }"
      >
        <div
          class="row-inner"
          :style="{ gap: `${gap}px` }"
        >
          <CameraCard
            v-for="(camera, colIndex) in rows[virtualRow.index]"
            :key="camera.id"
            :camera="camera"
            :is-focused="focusIndex === getGlobalIndex(virtualRow.index, colIndex)"
            :show-preview="isPreviewActive(camera.id)"
            :style="{ width: `${cardWidth}px` }"
            @select="handleSelect"
            @focus="handleFocus(camera, virtualRow.index, colIndex)"
            @blur="handleBlur"
          >
            <template #preview>
              <VideoPreview
                v-if="isPreviewActive(camera.id)"
                :stream-url="camera.streamUrl"
                :active="true"
              />
            </template>
          </CameraCard>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.camera-grid-container {
  flex: 1;
  height: 100%;
  overflow-y: auto;
  /* Padding for card hover effects (scale + shadow) */
  padding: 12px;
}

.virtual-list {
  position: relative;
  width: 100%;
}

.virtual-row {
  display: flex;
  align-items: flex-start;
}

.row-inner {
  display: flex;
  width: 100%;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: var(--text-secondary, #b3b3b3);
  font-size: 18px;
  padding: 16px;
}

.camera-grid-container.is-tv .empty-state {
  padding: 48px;
}

@media (min-width: 960px) {
  .empty-state {
    font-size: 24px;
    min-height: 300px;
  }
}
</style>
