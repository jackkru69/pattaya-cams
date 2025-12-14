# Epic 1: Core Infrastructure

**Epic ID:** E1
**Title:** Core Infrastructure
**Status:** Draft
**Priority:** P0 - Critical Path
**Estimated Effort:** 8-10 story points

---

## Epic Description

Базовая настройка проекта pattaya-cams: установка зависимостей, создание stores, API сервиса, системы кэширования и определение платформы (Mobile/TV).

## Business Value

Фундамент для всех последующих features. Без этой инфраструктуры невозможна реализация UI и функциональности приложения.

## Dependencies

- None (первый epic)

## Acceptance Criteria

- [ ] Проект настроен с Pinia, hls.js, Leaflet, @vueuse/core
- [ ] API сервис загружает список камер
- [ ] Кэширование работает (localStorage + TTL)
- [ ] Platform detection определяет Mobile vs TV
- [ ] Базовые TypeScript типы определены

---

## User Stories

### Story 1.1: Project Dependencies Setup

**ID:** S1.1
**Title:** Установка зависимостей проекта
**Status:** Draft
**Points:** 2

#### Description

Как разработчик, я хочу установить все необходимые зависимости, чтобы начать разработку приложения.

#### Acceptance Criteria

- [x] Pinia установлен и подключен к Vue app
- [x] hls.js установлен
- [x] Leaflet и @types/leaflet установлены
- [x] @vueuse/core установлен
- [x] Проект компилируется без ошибок

#### Technical Notes

```bash
yarn add pinia hls.js leaflet @vueuse/core
yarn add -D @types/leaflet
```

#### Tasks

- [x] Install dependencies via yarn
- [x] Configure Pinia in main.ts
- [x] Verify TypeScript compilation
- [x] Test dev server starts

---

### Story 1.2: TypeScript Types Definition

**ID:** S1.2
**Title:** Определение TypeScript типов
**Status:** Done
**Points:** 1

#### Description

Как разработчик, я хочу иметь типизированные интерфейсы для Camera и других сущностей.

#### Acceptance Criteria

- [x] Camera interface определён
- [x] CameraStore types определены
- [x] Settings types определены

#### Technical Notes

```typescript
// src/types/index.ts
export interface Camera {
  id: string;
  name: string;
  lat: number;
  lng: number;
  streamUrl: string;
  thumbnail?: string;
  role?: string;
}

export type ViewMode = 'list' | 'map';
export type FilterMode = 'all' | 'favorites';
```

#### Tasks

- [ ] Create src/types/index.ts
- [x] Define Camera interface
- [x] Define ViewMode and FilterMode types
- [x] Export all types

---

### Story 1.3: API Service Implementation

**ID:** S1.3
**Title:** Реализация API сервиса
**Status:** Done
**Points:** 2

#### Description

Как система, я должна загружать список камер из Pattaya IOC API, чтобы отображать их пользователю.

#### Acceptance Criteria

- [x] fetchCameras() загружает список камер
- [x] Ошибки API обрабатываются gracefully
- [x] При ошибке возвращается stale cache (если есть)

#### Technical Notes

```typescript
// src/services/api.ts
const API_BASE = 'https://api.example.com'; // TBD: actual API URL

export async function fetchCameras(): Promise<Camera[]> {
  const response = await fetch(`${API_BASE}/cameras`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
```

#### Tasks

- [ ] Create src/services/api.ts
- [ ] Implement fetchCameras function
- [ ] Add error handling
- [ ] Add fallback to stale cache

---

### Story 1.4: Cache Service Implementation

**ID:** S1.4
**Title:** Реализация кэширования
**Status:** Done
**Points:** 2

#### Description

Как система, я должна кэшировать список камер для быстрого старта и offline режима.

#### Acceptance Criteria

- [x] Камеры кэшируются в localStorage
- [x] TTL 1 час для кэша
- [x] getStale() возвращает просроченный кэш для fallback
- [x] Избранное сохраняется отдельно (без TTL)

#### Technical Notes

```typescript
// src/services/storage.ts
const CACHE_TTL = 3600000; // 1 hour

export const cameraCache = {
  set(cameras: Camera[]): void { ... },
  get(): Camera[] | null { ... },
  getStale(): Camera[] | null { ... }
};

export const favoritesStorage = {
  get(): string[] { ... },
  set(ids: string[]): void { ... }
};
```

#### Tasks

- [ ] Create src/services/storage.ts
- [ ] Implement cameraCache with TTL
- [ ] Implement favoritesStorage
- [ ] Add unit tests for cache logic

---

### Story 1.5: Pinia Stores Setup

**ID:** S1.5
**Title:** Настройка Pinia stores
**Status:** Done
**Points:** 2

#### Description

Как разработчик, я хочу иметь централизованное управление состоянием через Pinia stores.

#### Acceptance Criteria

- [x] useCameraStore управляет списком камер и loading state
- [x] useFavoritesStore управляет избранным с persistence
- [x] useSettingsStore управляет viewMode и filterMode

#### Technical Notes

```typescript
// src/stores/cameras.ts
export const useCameraStore = defineStore('cameras', () => {
  const cameras = ref<Camera[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const selectedCamera = ref<Camera | null>(null);
  
  async function loadCameras() { ... }
  
  return { cameras, loading, error, selectedCamera, loadCameras };
});
```

#### Tasks

- [ ] Create src/stores/cameras.ts
- [ ] Create src/stores/favorites.ts
- [ ] Create src/stores/settings.ts
- [ ] Connect to localStorage persistence

---

### Story 1.6: Platform Detection Composable

**ID:** S1.6
**Title:** Определение платформы (Mobile/TV)
**Status:** Done
**Points:** 1

#### Description

Как система, я должна определять тип устройства (Mobile или TV) для адаптации UI.

#### Acceptance Criteria

- [x] usePlatform() возвращает isTV и isMobile
- [x] TV определяется как large screen + no touch
- [x] Реактивно обновляется при изменении условий

#### Technical Notes

```typescript
// src/composables/usePlatform.ts
export function usePlatform() {
  const isTV = computed(() => {
    const isLargeScreen = window.matchMedia('(min-width: 960px)').matches;
    const hasNoTouch = !('ontouchstart' in window);
    return isLargeScreen && hasNoTouch;
  });
  
  const isMobile = computed(() => !isTV.value);
  
  return { isTV, isMobile };
}
```

#### Tasks

- [ ] Create src/composables/usePlatform.ts
- [ ] Implement platform detection logic
- [ ] Test on emulator and real device

---

## Definition of Done (Epic Level)

- [x] All stories completed and tested
- [x] API loads camera list successfully
- [x] Cache works correctly with TTL
- [x] Stores are reactive and functional
- [x] Platform detection works on Mobile and TV
- [x] No TypeScript errors
- [ ] Code reviewed
