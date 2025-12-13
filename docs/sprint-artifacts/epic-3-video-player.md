# Epic 3: Video Player

**Epic ID:** E3
**Title:** Video Player
**Status:** Draft
**Priority:** P0 - Critical Path
**Estimated Effort:** 8-10 story points

---

## Epic Description

Реализация fullscreen HLS-плеера с overlay controls, поддержкой D-pad управления и возможностью добавления в избранное.

## Business Value

Core функция приложения — просмотр live video streams. Без плеера приложение бесполезно.

## Dependencies

- E1: Core Infrastructure (hls.js setup)
- E2: Camera List View (camera selection)

## Acceptance Criteria

- [ ] HLS-поток воспроизводится в fullscreen
- [ ] Overlay с информацией о камере (auto-hide)
- [ ] Кнопка добавления в избранное
- [ ] D-pad управление (back, play/pause)
- [ ] Переключение камер < 3 секунд

---

## User Stories

### Story 3.1: HLS Player Composable

**ID:** S3.1
**Title:** HLS Player Composable
**Status:** Done
**Points:** 3

#### Description

Как система, я должна воспроизводить HLS-потоки (.m3u8) в video элементе.

#### Acceptance Criteria

- [x] loadStream(url) загружает и воспроизводит HLS
- [x] destroy() корректно очищает ресурсы
- [x] Обработка ошибок загрузки потока
- [x] Fallback для Safari (native HLS)

#### Technical Notes

```typescript
// src/composables/useHlsPlayer.ts
import Hls from 'hls.js';

export function useHlsPlayer(videoRef: Ref<HTMLVideoElement | null>) {
  const hls = ref<Hls | null>(null);
  const isPlaying = ref(false);
  const error = ref<string | null>(null);
  
  const loadStream = (url: string) => {
    error.value = null;
    
    if (Hls.isSupported()) {
      hls.value = new Hls({ 
        enableWorker: false,
        lowLatencyMode: true 
      });
      hls.value.loadSource(url);
      hls.value.attachMedia(videoRef.value!);
      
      hls.value.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          error.value = 'Stream error';
        }
      });
    } else if (videoRef.value?.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari native HLS
      videoRef.value.src = url;
    }
  };
  
  const destroy = () => {
    hls.value?.destroy();
    hls.value = null;
  };
  
  const togglePlay = () => {
    if (videoRef.value?.paused) {
      videoRef.value.play();
    } else {
      videoRef.value?.pause();
    }
  };
  
  return { loadStream, destroy, togglePlay, isPlaying, error };
}
```

#### Tasks

- [ ] Create useHlsPlayer composable
- [ ] Implement HLS.js integration
- [ ] Add Safari fallback
- [ ] Add error handling
- [ ] Test with real HLS streams

---

### Story 3.2: Fullscreen Player Component

**ID:** S3.2
**Title:** Fullscreen Player Component
**Status:** Done
**Points:** 3

#### Description

Как пользователь, я хочу смотреть камеру на весь экран, чтобы погрузиться в просмотр.

#### Acceptance Criteria

- [x] Video занимает весь экран
- [x] Черный фон за видео
- [x] Плавный вход/выход из fullscreen
- [x] Поддержка landscape и portrait

#### Technical Notes

```vue
<!-- src/components/player/FullscreenPlayer.vue -->
<template>
  <Teleport to="body">
    <div v-if="isOpen" class="fullscreen-player">
      <HlsVideo 
        ref="videoRef" 
        :stream-url="camera?.streamUrl" 
        @click="toggleOverlay"
      />
      <PlayerOverlay 
        v-if="showOverlay"
        :camera="camera"
        @back="close"
        @toggle-favorite="toggleFavorite"
      />
    </div>
  </Teleport>
</template>

<style>
.fullscreen-player {
  position: fixed;
  inset: 0;
  background: #000;
  z-index: 1000;
}
</style>
```

#### Tasks

- [ ] Create FullscreenPlayer.vue
- [ ] Create HlsVideo.vue wrapper
- [ ] Implement fullscreen CSS
- [ ] Add enter/exit transitions

---

### Story 3.3: Player Overlay

**ID:** S3.3
**Title:** Overlay с информацией и controls
**Status:** Done
**Points:** 2

#### Description

Как пользователь, я хочу видеть информацию о камере и иметь доступ к controls в fullscreen.

#### Acceptance Criteria

- [x] Overlay показывает название камеры
- [x] Кнопка "Back" для выхода
- [x] Кнопка избранного
- [x] Auto-hide через 3 секунды
- [x] Показывается при любом input

#### Technical Notes

```vue
<!-- src/components/player/PlayerOverlay.vue -->
<template>
  <Transition name="fade">
    <div v-if="visible" class="player-overlay">
      <div class="overlay-top">
        <button class="back-btn" @click="$emit('back')">← Back</button>
        <span class="camera-name">{{ camera.name }}</span>
        <FavoriteButton :camera-id="camera.id" />
      </div>
    </div>
  </Transition>
</template>
```

```typescript
// Auto-hide logic
const visible = ref(true);
let hideTimeout: number;

const showOverlay = () => {
  visible.value = true;
  clearTimeout(hideTimeout);
  hideTimeout = setTimeout(() => {
    visible.value = false;
  }, 3000);
};

onMounted(() => {
  window.addEventListener('keydown', showOverlay);
  window.addEventListener('mousemove', showOverlay);
});
```

#### UX Reference

- See UX Design: Fullscreen Player → Overlay Behavior

#### Tasks

- [ ] Create PlayerOverlay.vue
- [ ] Implement auto-hide logic (3s)
- [ ] Add fade transition
- [ ] Style according to UX spec

---

### Story 3.4: D-pad Player Controls

**ID:** S3.4
**Title:** D-pad управление плеером
**Status:** Done
**Points:** 2

#### Description

Как пользователь TV, я хочу управлять плеером пультом, чтобы не нужен был touch.

#### Acceptance Criteria

- [x] Back button (или кнопка Back на пульте) закрывает плеер
- [x] Enter/OK показывает overlay
- [x] При показе overlay Enter переключает play/pause
- [x] Стрелки показывают overlay

#### Technical Notes

```typescript
// In FullscreenPlayer.vue
const handleKeydown = (e: KeyboardEvent) => {
  switch (e.key) {
    case 'Escape':
    case 'Backspace':
      close();
      break;
    case 'Enter':
      if (showOverlay.value) {
        togglePlay();
      } else {
        showOverlay.value = true;
      }
      break;
    case 'ArrowUp':
    case 'ArrowDown':
    case 'ArrowLeft':
    case 'ArrowRight':
      showOverlayWithTimeout();
      break;
  }
};
```

#### Tasks

- [ ] Add keyboard event handling
- [ ] Handle Back/Escape
- [ ] Handle Enter for play/pause
- [ ] Test on TV emulator

---

## Definition of Done (Epic Level)

- [ ] All stories completed
- [ ] HLS streams play correctly
- [ ] Fullscreen works on Mobile and TV
- [ ] Overlay auto-hides after 3 seconds
- [ ] D-pad controls work
- [ ] Stream switch < 3 seconds (NFR2)
- [ ] No crashes on stream errors (NFR16)
- [ ] Memory properly cleaned up on exit
