# Epic 2: Camera List View

**Epic ID:** E2
**Title:** Camera List View
**Status:** Draft
**Priority:** P0 - Critical Path
**Estimated Effort:** 13-15 story points

---

## Epic Description

Реализация основного экрана приложения — grid-список камер с превью, навигацией (touch для Mobile, D-pad для TV) и отображением избранных камер вверху списка.

## Business Value

Core UI для просмотра камер. Позволяет пользователю быстро находить и выбирать камеры для просмотра.

## Dependencies

- E1: Core Infrastructure (stores, types, platform detection)

## Acceptance Criteria

- [ ] Камеры отображаются в grid-layout
- [ ] На Mobile работает touch scroll
- [ ] На TV работает D-pad навигация
- [ ] Focus на камере запускает превью
- [ ] Избранные камеры отображаются вверху
- [ ] Фильтр "только избранные" работает

---

## User Stories

### Story 2.1: Camera Card Component

**ID:** S2.1
**Title:** Компонент карточки камеры
**Status:** Done
**Points:** 3

#### Description

Как пользователь, я хочу видеть карточку камеры с названием и превью, чтобы понимать что показывает камера.

#### Acceptance Criteria

- [x] Карточка показывает thumbnail или placeholder
- [x] Название камеры отображается под превью
- [x] Иконка избранного видна если камера в favorites
- [x] Состояния: default, focused, loading, error

#### Technical Notes

```vue
<!-- src/components/camera/CameraCard.vue -->
<template>
  <div 
    class="camera-card" 
    :class="{ focused: isFocused, favorite: isFavorite }"
    tabindex="0"
  >
    <div class="camera-preview">
      <VideoPreview v-if="isFocused" :stream-url="camera.streamUrl" />
      <img v-else :src="camera.thumbnail || placeholder" />
    </div>
    <div class="camera-info">
      <span class="camera-name">{{ camera.name }}</span>
      <FavoriteButton :camera-id="camera.id" />
    </div>
  </div>
</template>
```

#### UX Reference

- Card dimensions: 160x150px (Mobile), 320x220px (TV)
- Focus: 3px accent border, scale 1.05
- See UX Design: UI Components Library → Camera Card

#### Tasks

- [ ] Create CameraCard.vue component
- [ ] Implement all visual states
- [ ] Add focus handling
- [ ] Style according to UX spec
- [ ] Add accessibility attributes

---

### Story 2.2: Camera Grid Component

**ID:** S2.2
**Title:** Grid-список камер
**Status:** Done
**Points:** 3

#### Description

Как пользователь, я хочу видеть все камеры в удобной сетке, чтобы легко находить нужную.

#### Acceptance Criteria

- [x] Камеры отображаются в grid (2 колонки Mobile, 4 колонки TV)
- [x] Избранные камеры отображаются вверху списка
- [x] Grid адаптируется под размер экрана
- [x] Применяется overscan-safe margin на TV

#### Technical Notes

```vue
<!-- src/components/camera/CameraGrid.vue -->
<template>
  <div class="camera-grid">
    <CameraCard
      v-for="camera in sortedCameras"
      :key="camera.id"
      :camera="camera"
      :is-focused="focusIndex === index"
      @click="selectCamera(camera)"
    />
  </div>
</template>
```

```css
.camera-grid {
  display: grid;
  grid-template-columns: repeat(var(--grid-columns), 1fr);
  gap: var(--card-gap);
  padding: var(--safe-margin);
}
```

#### Tasks

- [ ] Create CameraGrid.vue component
- [ ] Implement sorted cameras (favorites first)
- [ ] Add responsive grid CSS
- [ ] Integrate with camera store

---

### Story 2.3: Focus Navigation Composable

**ID:** S2.3
**Title:** D-pad навигация по grid
**Status:** Done
**Points:** 3

#### Description

Как пользователь TV, я хочу перемещаться по камерам стрелками на пульте, чтобы выбирать камеры без touch.

#### Acceptance Criteria

- [x] Стрелки ←→↑↓ перемещают фокус по grid
- [x] Enter/OK выбирает камеру (открывает fullscreen)
- [x] Фокус визуально выделен
- [x] При фокусе запускается callback (для превью)

#### Technical Notes

```typescript
// src/composables/useFocusGrid.ts
export function useFocusGrid<T>(options: {
  items: Ref<T[]>;
  columns: Ref<number>;
  onFocus?: (item: T, index: number) => void;
  onSelect?: (item: T, index: number) => void;
}) {
  const focusIndex = ref(0);
  
  const handleKeydown = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowLeft': moveFocus(-1); break;
      case 'ArrowRight': moveFocus(1); break;
      case 'ArrowUp': moveFocus(-options.columns.value); break;
      case 'ArrowDown': moveFocus(options.columns.value); break;
      case 'Enter': options.onSelect?.(currentItem, focusIndex.value); break;
    }
  };
  
  return { focusIndex, handleKeydown };
}
```

#### Tasks

- [ ] Create useFocusGrid composable
- [ ] Implement arrow key handling
- [ ] Add boundary checks
- [ ] Integrate with CameraGrid
- [ ] Test on TV emulator

---

### Story 2.4: Video Preview Component

**ID:** S2.4
**Title:** Превью видео при фокусе
**Status:** Done
**Points:** 3

#### Description

Как пользователь, я хочу видеть живое превью камеры при фокусе на карточке, чтобы понимать что сейчас показывает камера.

#### Acceptance Criteria

- [x] Превью запускается через 300ms после фокуса
- [x] Превью воспроизводится muted
- [x] Только одно активное превью одновременно
- [x] Превью останавливается при потере фокуса

#### Technical Notes

```typescript
// src/composables/usePreview.ts
export function usePreview() {
  const activePreviewId = ref<string | null>(null);
  
  const startPreview = useDebounceFn((cameraId: string) => {
    stopPreview();
    activePreviewId.value = cameraId;
  }, 300);
  
  const stopPreview = () => {
    activePreviewId.value = null;
  };
  
  return { activePreviewId, startPreview, stopPreview };
}
```

```vue
<!-- src/components/camera/VideoPreview.vue -->
<template>
  <video ref="videoRef" muted autoplay playsinline />
</template>
```

#### Performance Requirements

- Preview start: < 1 second (NFR1)
- Max concurrent previews: 1

#### Tasks

- [ ] Create VideoPreview.vue component
- [ ] Create usePreview composable
- [ ] Integrate hls.js for HLS streams
- [ ] Add debounce logic (300ms)
- [ ] Test preview performance

---

### Story 2.5: List View Container

**ID:** S2.5
**Title:** Контейнер List View
**Status:** Done
**Points:** 2

#### Description

Как пользователь, я хочу видеть полноценный экран списка камер с header и grid.

#### Acceptance Criteria

- [x] ListView содержит CameraGrid
- [x] Loading state показывает skeleton/spinner
- [x] Error state показывает сообщение и retry
- [x] Empty state если нет камер

#### Technical Notes

```vue
<!-- src/components/ListView.vue -->
<template>
  <div class="list-view">
    <LoadingSpinner v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="loadCameras" />
    <CameraGrid v-else :cameras="cameras" />
  </div>
</template>
```

#### Tasks

- [ ] Create ListView.vue component
- [ ] Add loading state
- [ ] Add error state with retry
- [ ] Connect to camera store

---

### Story 2.6: Favorites Filter

**ID:** S2.6
**Title:** Фильтр избранных камер
**Status:** Done
**Points:** 1

#### Description

Как пользователь, я хочу фильтровать список чтобы видеть только избранные камеры.

#### Acceptance Criteria

- [x] Toggle переключает между "All" и "Favorites"
- [x] При фильтре показываются только избранные
- [x] Состояние фильтра сохраняется при навигации

#### Technical Notes

```vue
<!-- src/components/common/FilterToggle.vue -->
<template>
  <button 
    class="filter-toggle" 
    :class="{ active: filterMode === 'favorites' }"
    @click="toggleFilter"
  >
    {{ filterMode === 'favorites' ? '⭐ Favorites' : 'All' }}
  </button>
</template>
```

#### Tasks

- [ ] Create FilterToggle.vue component
- [ ] Connect to settings store
- [ ] Update CameraGrid to respect filter

---

## Definition of Done (Epic Level)

- [ ] All stories completed
- [ ] Grid displays cameras correctly on Mobile and TV
- [ ] D-pad navigation works smoothly
- [ ] Focus preview starts within 1 second
- [ ] Favorites appear at top of list
- [ ] Filter toggle works
- [ ] Meets NFR1 (preview < 1s) and NFR3 (navigation < 100ms)
- [ ] Accessibility: focus visible, keyboard navigable
