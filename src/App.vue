<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { storeToRefs } from 'pinia';
import type { Camera } from '@/types';
import { useCameraStore, useSettingsStore } from '@/stores';
import AppHeader from '@/components/common/AppHeader.vue';
import ListView from '@/components/ListView.vue';
import MapView from '@/components/map/MapView.vue';
import FullscreenPlayer from '@/components/player/FullscreenPlayer.vue';

const cameraStore = useCameraStore();
const settingsStore = useSettingsStore();

const { cameras } = storeToRefs(cameraStore);
const { viewMode } = storeToRefs(settingsStore);

const selectedCamera = ref<Camera | null>(null);
const isPlayerOpen = ref(false);

const isListView = computed(() => viewMode.value === 'list');
const isMapView = computed(() => viewMode.value === 'map');

// Close player when switching views
watch(viewMode, () => {
  if (isPlayerOpen.value) {
    isPlayerOpen.value = false;
    selectedCamera.value = null;
  }
});

function openPlayer(camera: Camera) {
  selectedCamera.value = camera;
  isPlayerOpen.value = true;
}

function closePlayer() {
  isPlayerOpen.value = false;
  selectedCamera.value = null;
}

onMounted(() => {
  cameraStore.loadCameras();
});
</script>

<template>
  <div class="app">
    <AppHeader />
    
    <main class="main-content">
      <Transition name="view-fade" mode="out-in">
        <ListView 
          v-if="isListView" 
          key="list"
          @open-player="openPlayer" 
        />
        <MapView 
          v-else-if="isMapView"
          key="map"
          :cameras="cameras"
          @open-player="openPlayer"
        />
      </Transition>
    </main>
    
    <FullscreenPlayer
      :camera="selectedCamera"
      :is-open="isPlayerOpen"
      @close="closePlayer"
    />
  </div>
</template>

<style>
:root {
  /* Colors - Dark Theme */
  --bg-primary: #121212;
  --bg-secondary: #1e1e1e;
  --bg-elevated: #2d2d2d;
  --text-primary: #ffffff;
  --text-secondary: #b3b3b3;
  --accent: #1db954;
  --accent-soft: rgba(29, 185, 84, 0.2);
  --error: #ff5252;
  --favorite: #ff6b6b;

  /* Safe area insets for edge-to-edge */
  --sat: env(safe-area-inset-top, 0px);
  --sab: env(safe-area-inset-bottom, 0px);
  --sal: env(safe-area-inset-left, 0px);
  --sar: env(safe-area-inset-right, 0px);

  /* Spacing */
  --safe-margin: 16px;
  --card-gap: 16px;
  --grid-columns: 2;
}

@media (min-width: 960px) {
  :root {
    --safe-margin: 48px;
    --card-gap: 24px;
    --grid-columns: 4;
  }
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  overflow: hidden;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 16px;
  line-height: 1.5;
  color: var(--text-primary);
  background: var(--bg-primary);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.app {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.main-content {
  flex: 1;
  overflow: hidden;
}

/* View transition */
.view-fade-enter-active,
.view-fade-leave-active {
  transition: opacity 0.2s ease;
}

.view-fade-enter-from,
.view-fade-leave-to {
  opacity: 0;
}

/* Focus styles for accessibility */
:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
</style>