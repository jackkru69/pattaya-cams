# Epic 6: View Switching

**Epic ID:** E6
**Title:** View Switching
**Status:** Draft
**Priority:** P1 - High
**Estimated Effort:** 4-5 story points

---

## Epic Description

Переключение между List View и Map View с сохранением состояния фильтров и корректной работой на обеих платформах.

## Business Value

Гибкость навигации — пользователь выбирает удобный способ поиска камер (список или карта).

## Dependencies

- E2: Camera List View
- E5: Map View
- E4: Favorites System (shared filter state)

## Acceptance Criteria

- [ ] Кнопка переключения между List и Map
- [ ] Состояние фильтра сохраняется при переключении
- [ ] Плавная анимация перехода
- [ ] Работает с touch и D-pad

---

## User Stories

### Story 6.1: View Toggle Component

**ID:** S6.1
**Title:** Компонент переключения view
**Status:** Draft
**Points:** 2

#### Description

Как пользователь, я хочу переключаться между списком и картой одной кнопкой.

#### Acceptance Criteria

- [ ] Toggle показывает текущий режим (List/Map)
- [ ] Клик/tap переключает режим
- [ ] На TV доступен через D-pad
- [ ] Визуально понятно какой режим активен

#### Technical Notes

```vue
<!-- src/components/common/ViewToggle.vue -->
<template>
  <div class="view-toggle" role="tablist">
    <button 
      role="tab"
      :aria-selected="viewMode === 'list'"
      :class="{ active: viewMode === 'list' }"
      @click="setViewMode('list')"
    >
      📋 List
    </button>
    <button 
      role="tab"
      :aria-selected="viewMode === 'map'"
      :class="{ active: viewMode === 'map' }"
      @click="setViewMode('map')"
    >
      🗺️ Map
    </button>
  </div>
</template>

<script setup lang="ts">
const settingsStore = useSettingsStore();
const { viewMode } = storeToRefs(settingsStore);
const { setViewMode } = settingsStore;
</script>

<style>
.view-toggle {
  display: flex;
  gap: 8px;
  padding: 4px;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.view-toggle button {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  min-width: 48px;
  min-height: 48px;
}

.view-toggle button.active {
  background: var(--accent);
  color: var(--text-primary);
}

.view-toggle button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
</style>
```

#### UX Reference

- Icons: 📋 List, 🗺️ Map (24dp)
- Touch target: min 48dp
- See UX Design: Toggle Button

#### Tasks

- [ ] Create ViewToggle.vue component
- [ ] Connect to settings store
- [ ] Style according to UX spec
- [ ] Add keyboard navigation support
- [ ] Add accessibility attributes

---

### Story 6.2: App Header with Controls

**ID:** S6.2
**Title:** Header с controls
**Status:** Draft
**Points:** 2

#### Description

Как пользователь, я хочу иметь удобный доступ к переключателям view и filter.

#### Acceptance Criteria

- [ ] Header содержит ViewToggle и FilterToggle
- [ ] Фиксированный вверху экрана
- [ ] Учитывает TV safe margins
- [ ] Не перекрывает контент

#### Technical Notes

```vue
<!-- src/components/common/AppHeader.vue -->
<template>
  <header class="app-header">
    <div class="header-content">
      <ViewToggle />
      <FilterToggle />
    </div>
  </header>
</template>

<style>
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--bg-primary);
  padding: var(--safe-margin);
  padding-bottom: 16px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
</style>
```

#### Tasks

- [ ] Create AppHeader.vue component
- [ ] Include ViewToggle and FilterToggle
- [ ] Apply TV safe margins
- [ ] Test on both platforms

---

### Story 6.3: View Transition Animation

**ID:** S6.3
**Title:** Анимация перехода между views
**Status:** Draft
**Points:** 1

#### Description

Как пользователь, я хочу видеть плавный переход между списком и картой.

#### Acceptance Criteria

- [ ] Fade или slide transition между views
- [ ] Длительность 200-300ms
- [ ] Не блокирует navigation

#### Technical Notes

```vue
<!-- In App.vue -->
<template>
  <div class="app">
    <AppHeader />
    <main class="main-content">
      <Transition name="view-fade" mode="out-in">
        <ListView v-if="viewMode === 'list'" key="list" />
        <MapView v-else key="map" />
      </Transition>
    </main>
    <FullscreenPlayer />
  </div>
</template>

<style>
.view-fade-enter-active,
.view-fade-leave-active {
  transition: opacity 0.2s ease;
}

.view-fade-enter-from,
.view-fade-leave-to {
  opacity: 0;
}
</style>
```

#### UX Reference

- View switch: 300ms, ease-in-out
- See UX Design: Transitions table

#### Tasks

- [ ] Add Vue Transition component
- [ ] Implement fade animation
- [ ] Test transition smoothness
- [ ] Respect prefers-reduced-motion

---

### Story 6.4: Settings Store

**ID:** S6.4  
**Title:** Settings Store для view/filter state
**Status:** Draft
**Points:** 1

#### Description

Как система, я должна сохранять состояние view mode и filter mode.

#### Acceptance Criteria

- [ ] viewMode хранит 'list' | 'map'
- [ ] filterMode хранит 'all' | 'favorites'
- [ ] Состояние сохраняется при переключении
- [ ] Default: list view, all cameras

#### Technical Notes

```typescript
// src/stores/settings.ts
import { defineStore } from 'pinia';

export const useSettingsStore = defineStore('settings', () => {
  const viewMode = ref<'list' | 'map'>('list');
  const filterMode = ref<'all' | 'favorites'>('all');
  
  const setViewMode = (mode: 'list' | 'map') => {
    viewMode.value = mode;
  };
  
  const setFilterMode = (mode: 'all' | 'favorites') => {
    filterMode.value = mode;
  };
  
  const toggleFilter = () => {
    filterMode.value = filterMode.value === 'all' ? 'favorites' : 'all';
  };
  
  return { 
    viewMode, 
    filterMode, 
    setViewMode, 
    setFilterMode, 
    toggleFilter 
  };
});
```

#### Tasks

- [ ] Create settings store
- [ ] Implement view mode management
- [ ] Implement filter mode management
- [ ] Connect to components

---

## Definition of Done (Epic Level)

- [ ] All stories completed
- [ ] View toggle works on Mobile and TV
- [ ] Filter state preserved when switching views (FR24)
- [ ] Smooth transition animation
- [ ] D-pad can navigate to toggle (FR26)
- [ ] Header doesn't overlap content
- [ ] Meets accessibility requirements
