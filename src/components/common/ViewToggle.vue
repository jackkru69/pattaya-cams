<script setup lang="ts">
import { computed } from 'vue';
import { useSettingsStore } from '@/stores';

const settingsStore = useSettingsStore();

const isMapView = computed(() => settingsStore.viewMode === 'map');

function toggle() {
  settingsStore.toggleView();
}
</script>

<template>
  <button
    class="view-toggle"
    :aria-label="isMapView ? 'Переключить на список' : 'Переключить на карту'"
    @click="toggle"
  >
    <span class="icon">{{ isMapView ? '📋' : '🗺️' }}</span>
    <span class="label">{{ isMapView ? 'Список' : 'Карта' }}</span>
  </button>
</template>

<style scoped>
.view-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary, #ffffff);
  background: var(--bg-secondary, #1e1e1e);
  border: none;
  border-radius: 20px;
  cursor: pointer;
  min-height: 48px;
  transition: all 0.15s ease;
}

.view-toggle:hover {
  background: var(--bg-elevated, #2d2d2d);
}

.view-toggle:focus-visible {
  outline: 2px solid var(--accent, #1db954);
  outline-offset: 2px;
}

.icon {
  font-size: 18px;
}

@media (min-width: 960px) {
  .view-toggle {
    font-size: 18px;
    padding: 12px 20px;
  }

  .icon {
    font-size: 22px;
  }
}
</style>
