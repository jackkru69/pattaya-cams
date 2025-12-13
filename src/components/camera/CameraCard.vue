<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import type { Camera } from '@/types';
import { useFavoritesStore } from '@/stores';
import { getCachedSnapshot, captureSnapshot } from '@/composables';

const props = defineProps<{
  camera: Camera;
  isFocused?: boolean;
  showPreview?: boolean;
}>();

const emit = defineEmits<{
  select: [camera: Camera];
  focus: [camera: Camera];
  blur: [camera: Camera];
}>();

const favoritesStore = useFavoritesStore();
const snapshot = ref<string | null>(null);
const loadingSnapshot = ref(false);

const isFavorite = computed(() => favoritesStore.isFavorite(props.camera.id));

// Load or capture snapshot on mount
onMounted(() => {
  const cached = getCachedSnapshot(props.camera.id);
  if (cached) {
    snapshot.value = cached;
  } else {
    loadingSnapshot.value = true;
    captureSnapshot(props.camera.id, props.camera.streamUrl, (dataUrl) => {
      snapshot.value = dataUrl;
      loadingSnapshot.value = false;
    });
  }
});

function handleClick() {
  emit('select', props.camera);
}

function handleMouseEnter() {
  emit('focus', props.camera);
}

function handleMouseLeave() {
  emit('blur', props.camera);
}

function handleFocus() {
  emit('focus', props.camera);
}

function handleBlur() {
  emit('blur', props.camera);
}

function toggleFavorite(e: Event) {
  e.stopPropagation();
  favoritesStore.toggleFavorite(props.camera.id);
}
</script>

<template>
  <div
    class="camera-card"
    :class="{ focused: isFocused || showPreview, favorite: isFavorite }"
    tabindex="0"
    role="button"
    :aria-label="`${camera.name}${isFavorite ? ', в избранном' : ''}. Нажмите для просмотра`"
    @click="handleClick"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
    @focus="handleFocus"
    @blur="handleBlur"
    @keydown.enter="handleClick"
  >
    <div class="camera-preview">
      <!-- Cached snapshot thumbnail -->
      <img
        v-if="snapshot && !showPreview"
        :src="snapshot"
        :alt="camera.name"
        class="thumbnail"
      />
      <!-- Loading placeholder -->
      <div v-else-if="loadingSnapshot && !showPreview" class="placeholder loading">
        <span class="placeholder-icon">⏳</span>
      </div>
      <!-- Default placeholder -->
      <div v-else-if="!showPreview" class="placeholder">
        <span class="placeholder-icon">📷</span>
      </div>
      <!-- Preview video slot for focused/hover state -->
      <slot name="preview" />
    </div>
    <div class="camera-info">
      <span class="camera-name">{{ camera.name }}</span>
      <button
        class="favorite-btn"
        :class="{ active: isFavorite }"
        :aria-label="isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'"
        @click="toggleFavorite"
      >
        <span class="heart">{{ isFavorite ? '♥' : '♡' }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.camera-card {
  display: flex;
  flex-direction: column;
  background: var(--bg-secondary, #1e1e1e);
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.15s ease-out, box-shadow 0.15s ease-out;
  outline: none;
}

.camera-card:hover,
.camera-card.focused {
  transform: scale(1.05);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.camera-card.focused {
  outline: 3px solid var(--accent, #1db954);
  outline-offset: 4px;
}

.camera-preview {
  position: relative;
  aspect-ratio: 16 / 9;
  background: var(--bg-primary, #121212);
  overflow: hidden;
}

.thumbnail {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-primary, #121212);
}

.placeholder-icon {
  font-size: 2rem;
  opacity: 0.5;
}

.placeholder.loading .placeholder-icon {
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.camera-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  gap: 8px;
}

.camera-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary, #ffffff);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.favorite-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  min-height: 48px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: 50%;
  transition: background-color 0.15s;
}

.favorite-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.favorite-btn:focus-visible {
  outline: 2px solid var(--accent, #1db954);
  outline-offset: 2px;
}

.heart {
  font-size: 20px;
  color: var(--text-secondary, #b3b3b3);
  transition: color 0.15s, transform 0.15s;
}

.favorite-btn.active .heart {
  color: var(--favorite, #ff6b6b);
}

.favorite-btn:active .heart {
  transform: scale(0.9);
}

/* TV-specific styles */
@media (min-width: 960px) {
  .camera-name {
    font-size: 20px;
  }

  .camera-info {
    padding: 16px;
  }
}
</style>
