<script setup lang="ts">
import { computed } from 'vue';
import { useSettingsStore } from '@/stores';

const settingsStore = useSettingsStore();

const isActive = computed(() => settingsStore.filterMode === 'favorites');

function toggle() {
  settingsStore.toggleFilter();
}
</script>

<template>
  <button
    class="filter-toggle"
    :class="{ active: isActive }"
    :aria-pressed="isActive"
    @click="toggle"
  >
    <span class="icon">{{ isActive ? '⭐' : '☆' }}</span>
    <span class="label">{{ isActive ? 'Избранное' : 'Все' }}</span>
  </button>
</template>

<style scoped>
.filter-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary, #b3b3b3);
  background: var(--bg-secondary, #1e1e1e);
  border: none;
  border-radius: 20px;
  cursor: pointer;
  min-height: 48px;
  transition: all 0.15s ease;
}

.filter-toggle:hover {
  background: var(--bg-elevated, #2d2d2d);
}

.filter-toggle.active {
  color: var(--accent, #1db954);
  background: var(--accent-soft, rgba(29, 185, 84, 0.2));
}

.filter-toggle:focus-visible {
  outline: 2px solid var(--accent, #1db954);
  outline-offset: 2px;
}

.icon {
  font-size: 18px;
}

@media (min-width: 960px) {
  .filter-toggle {
    font-size: 18px;
    padding: 12px 20px;
  }

  .icon {
    font-size: 22px;
  }
}
</style>
