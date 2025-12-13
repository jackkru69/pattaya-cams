# Epic 4: Favorites System

**Epic ID:** E4
**Title:** Favorites System
**Status:** Draft
**Priority:** P1 - High
**Estimated Effort:** 5-6 story points

---

## Epic Description

Полноценная система избранного: добавление/удаление камер, persistence в localStorage, отображение избранных вверху списка и фильтрация.

## Business Value

Персонализация опыта. Позволяет быстро возвращаться к любимым камерам без поиска.

## Dependencies

- E1: Core Infrastructure (favoritesStorage)
- E2: Camera List View (filter integration)
- E3: Video Player (favorite button in overlay)

## Acceptance Criteria

- [ ] Камеру можно добавить в избранное одним действием
- [ ] Избранное сохраняется между сессиями
- [ ] Избранные камеры отображаются вверху списка
- [ ] Фильтр "только избранные" работает

---

## User Stories

### Story 4.1: Favorites Store

**ID:** S4.1
**Title:** Pinia store для избранного
**Status:** Done
**Points:** 2

#### Description

Как система, я должна управлять списком избранных камер с persistence в localStorage.

#### Acceptance Criteria

- [x] Store хранит массив favorite IDs
- [x] addFavorite(id) добавляет камеру
- [x] removeFavorite(id) удаляет камеру
- [x] toggleFavorite(id) переключает состояние
- [x] isFavorite(id) проверяет наличие
- [x] Автоматическая синхронизация с localStorage

#### Technical Notes

```typescript
// src/stores/favorites.ts
import { defineStore } from 'pinia';
import { favoritesStorage } from '@/services/storage';

export const useFavoritesStore = defineStore('favorites', () => {
  const favoriteIds = ref<string[]>(favoritesStorage.get());
  
  const isFavorite = (id: string) => favoriteIds.value.includes(id);
  
  const addFavorite = (id: string) => {
    if (!isFavorite(id)) {
      favoriteIds.value.push(id);
      favoritesStorage.set(favoriteIds.value);
    }
  };
  
  const removeFavorite = (id: string) => {
    favoriteIds.value = favoriteIds.value.filter(fid => fid !== id);
    favoritesStorage.set(favoriteIds.value);
  };
  
  const toggleFavorite = (id: string) => {
    if (isFavorite(id)) {
      removeFavorite(id);
    } else {
      addFavorite(id);
    }
  };
  
  return { favoriteIds, isFavorite, addFavorite, removeFavorite, toggleFavorite };
});
```

#### Tasks

- [ ] Create favorites store
- [ ] Implement CRUD operations
- [ ] Connect to localStorage
- [ ] Add unit tests

---

### Story 4.2: Favorite Button Component

**ID:** S4.2
**Title:** Кнопка избранного
**Status:** Done
**Points:** 2

#### Description

Как пользователь, я хочу добавлять камеру в избранное одним нажатием.

#### Acceptance Criteria

- [x] Кнопка показывает текущее состояние (filled/outline heart)
- [x] Tap/Click переключает состояние
- [x] Long press на карточке также переключает (Mobile)
- [x] Анимация при изменении состояния
- [x] Доступна с D-pad (focusable)

#### Technical Notes

```vue
<!-- src/components/common/FavoriteButton.vue -->
<template>
  <button 
    class="favorite-btn"
    :class="{ active: isFavorite }"
    @click.stop="toggle"
    :aria-label="isFavorite ? 'Remove from favorites' : 'Add to favorites'"
  >
    <span class="heart">{{ isFavorite ? '♥' : '♡' }}</span>
  </button>
</template>

<script setup lang="ts">
const props = defineProps<{ cameraId: string }>();
const favoritesStore = useFavoritesStore();

const isFavorite = computed(() => favoritesStore.isFavorite(props.cameraId));
const toggle = () => favoritesStore.toggleFavorite(props.cameraId);
</script>

<style>
.favorite-btn {
  min-width: 48px;
  min-height: 48px;
}
.favorite-btn.active .heart {
  color: var(--favorite);
}
</style>
```

#### UX Reference

- Heart icon: 24dp
- Touch target: min 48dp
- Color: --favorite (#FF6B6B)

#### Tasks

- [ ] Create FavoriteButton.vue
- [ ] Connect to favorites store
- [ ] Add click animation
- [ ] Style according to UX spec
- [ ] Add accessibility attributes

---

### Story 4.3: Sorted Camera List (Favorites First)

**ID:** S4.3
**Title:** Избранные камеры вверху списка
**Status:** Done
**Points:** 1

#### Description

Как пользователь, я хочу видеть избранные камеры вверху списка для быстрого доступа.

#### Acceptance Criteria

- [x] Избранные камеры всегда вверху
- [x] Порядок внутри групп сохраняется
- [x] Сортировка обновляется реактивно

#### Technical Notes

```typescript
// In CameraGrid.vue or useCameras composable
const sortedCameras = computed(() => {
  const favorites = cameras.value.filter(c => favoritesStore.isFavorite(c.id));
  const others = cameras.value.filter(c => !favoritesStore.isFavorite(c.id));
  return [...favorites, ...others];
});
```

#### Tasks

- [ ] Implement sorted cameras computed
- [ ] Test reactivity when favorites change
- [ ] Verify order is correct

---

### Story 4.4: Favorites Filter Integration

**ID:** S4.4
**Title:** Интеграция фильтра избранного
**Status:** Done
**Points:** 1

#### Description

Как пользователь, я хочу фильтровать список чтобы видеть только избранные камеры.

#### Acceptance Criteria

- [x] FilterToggle переключает режим all/favorites
- [x] В режиме favorites показываются только избранные
- [x] Фильтр работает на List View
- [x] Состояние фильтра сохраняется в settings store
**Points:** 1

#### Description

Как пользователь, я хочу фильтровать список чтобы видеть только избранные камеры.

#### Acceptance Criteria

- [ ] FilterToggle переключает режим all/favorites
- [ ] В режиме favorites показываются только избранные
- [ ] Фильтр работает на List View
- [ ] Состояние фильтра сохраняется в settings store

#### Technical Notes

```typescript
// In CameraGrid.vue
const displayedCameras = computed(() => {
  const sorted = sortedCameras.value;
  if (settingsStore.filterMode === 'favorites') {
    return sorted.filter(c => favoritesStore.isFavorite(c.id));
  }
  return sorted;
});
```

#### Tasks

- [ ] Connect FilterToggle to settings store
- [ ] Filter cameras based on filterMode
- [ ] Test filter toggle behavior

---

## Definition of Done (Epic Level)

- [ ] All stories completed
- [ ] Favorites persist between app restarts
- [ ] Favorite button works in card and player
- [ ] Favorites appear at top of list
- [ ] Filter shows only favorites when active
- [ ] No data loss on app close (NFR15)
- [ ] Accessible with screen reader
