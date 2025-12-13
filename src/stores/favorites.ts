import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { favoritesStorage } from '@/services/storage';

export const useFavoritesStore = defineStore('favorites', () => {
  const favoriteIds = ref<string[]>(favoritesStorage.get());

  const count = computed(() => favoriteIds.value.length);

  function isFavorite(id: string): boolean {
    return favoriteIds.value.includes(id);
  }

  function addFavorite(id: string) {
    if (!isFavorite(id)) {
      favoriteIds.value.push(id);
      favoritesStorage.set(favoriteIds.value);
    }
  }

  function removeFavorite(id: string) {
    favoriteIds.value = favoriteIds.value.filter((fid) => fid !== id);
    favoritesStorage.set(favoriteIds.value);
  }

  function toggleFavorite(id: string) {
    if (isFavorite(id)) {
      removeFavorite(id);
    } else {
      addFavorite(id);
    }
  }

  function clearAll() {
    favoriteIds.value = [];
    favoritesStorage.clear();
  }

  return {
    favoriteIds,
    count,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    clearAll,
  };
});
