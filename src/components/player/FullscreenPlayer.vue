<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue';
import type { Camera } from '@/types';
import { useHlsPlayer } from '@/composables/useHlsPlayer';
import { useFavoritesStore } from '@/stores';

const props = defineProps<{
  camera: Camera | null;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const favoritesStore = useFavoritesStore();

const videoRef = ref<HTMLVideoElement | null>(null);
const showOverlay = ref(true);
const overlayTimeout = ref<number | null>(null);

const { loadStream, destroy, togglePlay, isPlaying, isLoading, error } = useHlsPlayer(videoRef, {
  autoplay: true,
  muted: false,
});

// Load stream when opened - wait for DOM
watch(
  () => [props.isOpen, props.camera] as const,
  async ([open, camera]) => {
    if (open && camera) {
      // Wait for next tick so videoRef is available after v-if renders
      await nextTick();
      
      // Small delay to ensure video element is in DOM
      setTimeout(() => {
        if (videoRef.value && props.camera) {
          console.log('Starting stream for:', props.camera.name);
          loadStream(props.camera.streamUrl);
        }
      }, 100);
      
      showOverlayWithTimeout();
    } else {
      destroy();
    }
  },
  { immediate: true }
);

function showOverlayWithTimeout() {
  showOverlay.value = true;
  
  if (overlayTimeout.value) {
    clearTimeout(overlayTimeout.value);
  }
  
  overlayTimeout.value = window.setTimeout(() => {
    showOverlay.value = false;
  }, 3000);
}

function handleClose() {
  destroy();
  emit('close');
}

function handleToggleFavorite() {
  if (props.camera) {
    favoritesStore.toggleFavorite(props.camera.id);
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (!props.isOpen) return;

  switch (e.key) {
    case 'Escape':
    case 'Backspace':
      e.preventDefault();
      handleClose();
      break;
    case 'Enter':
    case ' ':
      e.preventDefault();
      if (showOverlay.value) {
        togglePlay();
      } else {
        showOverlayWithTimeout();
      }
      break;
    case 'ArrowUp':
    case 'ArrowDown':
    case 'ArrowLeft':
    case 'ArrowRight':
      showOverlayWithTimeout();
      break;
  }
}

function handleVideoClick() {
  showOverlayWithTimeout();
}

// Handle Android back button via popstate
function handlePopState() {
  if (props.isOpen) {
    handleClose();
  }
}

// Push history state when player opens, so Android back gesture works
watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      history.pushState({ player: true }, '');
    }
  }
);

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  window.addEventListener('popstate', handlePopState);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  window.removeEventListener('popstate', handlePopState);
  if (overlayTimeout.value) {
    clearTimeout(overlayTimeout.value);
  }
  destroy();
});
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div 
        v-if="isOpen && camera" 
        class="fullscreen-player"
        @click="handleVideoClick"
        @mousemove="showOverlayWithTimeout"
      >
        <!-- Video -->
        <video
          ref="videoRef"
          class="player-video"
          autoplay
          playsinline
        />

        <!-- Loading -->
        <div v-if="isLoading" class="player-loading">
          <span class="spinner">⏳</span>
          <p>Загрузка...</p>
        </div>

        <!-- Error -->
        <div v-if="error" class="player-error">
          <span class="error-icon">⚠️</span>
          <p>{{ error }}</p>
          <button class="retry-btn" @click="loadStream(camera.streamUrl)">
            Повторить
          </button>
        </div>

        <!-- Overlay -->
        <Transition name="fade">
          <div v-if="showOverlay" class="player-overlay">
            <div class="overlay-top">
              <button 
                class="back-btn"
                aria-label="Назад"
                @click.stop="handleClose"
              >
                ← Назад
              </button>
              
              <h2 class="camera-name">{{ camera.name }}</h2>
              
              <button
                class="favorite-btn"
                :class="{ active: favoritesStore.isFavorite(camera.id) }"
                :aria-label="favoritesStore.isFavorite(camera.id) ? 'Удалить из избранного' : 'Добавить в избранное'"
                @click.stop="handleToggleFavorite"
              >
                <span class="heart">{{ favoritesStore.isFavorite(camera.id) ? '♥' : '♡' }}</span>
              </button>
            </div>

            <div class="overlay-center">
              <button 
                class="play-pause-btn"
                :aria-label="isPlaying ? 'Пауза' : 'Воспроизвести'"
                @click.stop="togglePlay"
              >
                {{ isPlaying ? '⏸' : '▶' }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fullscreen-player {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.player-video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.player-loading,
.player-error {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background: rgba(0, 0, 0, 0.8);
  color: var(--text-primary, #ffffff);
}

.spinner {
  font-size: 48px;
  animation: pulse 1s infinite;
}

.error-icon {
  font-size: 48px;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.retry-btn {
  padding: 12px 24px;
  font-size: 16px;
  background: var(--accent, #1db954);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.player-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.7) 0%,
    transparent 30%,
    transparent 70%,
    rgba(0, 0, 0, 0.7) 100%
  );
  pointer-events: none;
}

.player-overlay > * {
  pointer-events: auto;
}

.overlay-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  padding-top: calc(16px + var(--sat, env(safe-area-inset-top, 0px)));
  padding-left: calc(16px + var(--sal, env(safe-area-inset-left, 0px)));
  padding-right: calc(16px + var(--sar, env(safe-area-inset-right, 0px)));
  gap: 16px;
}

@media (min-width: 960px) {
  .overlay-top {
    padding: 48px;
  }
}

.back-btn {
  padding: 12px 20px;
  font-size: 16px;
  font-weight: 500;
  color: white;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  min-height: 48px;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.back-btn:focus-visible {
  outline: 2px solid var(--accent, #1db954);
  outline-offset: 2px;
}

.camera-name {
  flex: 1;
  font-size: 18px;
  font-weight: 500;
  color: white;
  text-align: center;
  margin: 0;
}

@media (min-width: 960px) {
  .camera-name {
    font-size: 24px;
  }
}

.favorite-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  min-height: 48px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.favorite-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.favorite-btn:focus-visible {
  outline: 2px solid var(--accent, #1db954);
  outline-offset: 2px;
}

.heart {
  font-size: 24px;
  color: white;
}

.favorite-btn.active .heart {
  color: var(--favorite, #ff6b6b);
}

.overlay-center {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-pause-btn {
  width: 80px;
  height: 80px;
  font-size: 32px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-pause-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.play-pause-btn:focus-visible {
  outline: 2px solid var(--accent, #1db954);
  outline-offset: 4px;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
