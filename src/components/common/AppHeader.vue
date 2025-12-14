<script setup lang="ts">
import { usePlatform } from '@/composables';
import FilterToggle from './FilterToggle.vue';
import ViewToggle from './ViewToggle.vue';

const { isTV } = usePlatform();
</script>

<template>
  <header class="app-header" :class="{ 'is-tv': isTV }">
    <div class="header-content">
      <h1 class="app-title">Pattaya Cams</h1>
      <div class="header-controls">
        <FilterToggle />
        <ViewToggle />
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--bg-primary, #121212);
  border-bottom: 1px solid var(--bg-secondary, #1e1e1e);
  padding-top: var(--sat, env(safe-area-inset-top, 0px));
  padding-left: var(--sal, env(safe-area-inset-left, 0px));
  padding-right: var(--sar, env(safe-area-inset-right, 0px));
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px var(--safe-margin, 16px);
  gap: 16px;
}

.app-header.is-tv .header-content {
  padding: 16px var(--safe-margin, 48px);
}

.app-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

@media (min-width: 960px) {
  .app-title {
    font-size: 28px;
  }
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
