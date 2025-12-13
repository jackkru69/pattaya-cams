import { ref } from 'vue';
import { defineStore } from 'pinia';
import type { ViewMode, FilterMode } from '@/types';
import { settingsStorage } from '@/services/storage';

export const useSettingsStore = defineStore('settings', () => {
  const stored = settingsStorage.get();
  
  const viewMode = ref<ViewMode>(stored.viewMode || 'list');
  const filterMode = ref<FilterMode>(stored.filterMode || 'all');

  function setViewMode(mode: ViewMode) {
    viewMode.value = mode;
    settingsStorage.set({ viewMode: mode });
  }

  function setFilterMode(mode: FilterMode) {
    filterMode.value = mode;
    settingsStorage.set({ filterMode: mode });
  }

  function toggleFilter() {
    const newMode = filterMode.value === 'all' ? 'favorites' : 'all';
    setFilterMode(newMode);
  }

  function toggleView() {
    const newMode = viewMode.value === 'list' ? 'map' : 'list';
    setViewMode(newMode);
  }

  return {
    viewMode,
    filterMode,
    setViewMode,
    setFilterMode,
    toggleFilter,
    toggleView,
  };
});
