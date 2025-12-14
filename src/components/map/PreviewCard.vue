<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import type { Camera } from '@/types';
import { useFavoritesStore } from '@/stores';
import { getCachedSnapshot, captureSnapshot } from '@/composables';

const props = defineProps<{
  camera: Camera;
  isTV?: boolean;
}>();

const emit = defineEmits<{
  open: [];
  close: [];
}>();

const favoritesStore = useFavoritesStore();

const isFavorite = computed(() => favoritesStore.isFavorite(props.camera.id));
const thumbnail = ref<string | null>(getCachedSnapshot(props.camera.id));
const loading = ref(false);

// Load snapshot when preview opens
function loadSnapshot() {
  const cached = getCachedSnapshot(props.camera.id);
  if (cached) {
    thumbnail.value = cached;
    return;
  }

  loading.value = true;
  captureSnapshot(props.camera.id, props.camera.streamUrl, (dataUrl) => {
    thumbnail.value = dataUrl;
    loading.value = false;
  });
}

// Load on mount and when camera changes
onMounted(loadSnapshot);
watch(() => props.camera.id, loadSnapshot);

function toggleFavorite(e: Event) {
  e.stopPropagation();
  favoritesStore.toggleFavorite(props.camera.id);
}
</script>

<template>
  <div class="preview-card" :class="{ 'is-tv': isTV }">
    <button class="close-btn" aria-label="Закрыть" @click="emit('close')">
      ✕
    </button>
    
    <div class="preview-thumbnail">
      <img
        v-if="thumbnail"
        :src="thumbnail"
        :alt="camera.name"
      />
      <div v-else-if="loading" class="placeholder loading">
        <span>⏳</span>
      </div>
      <div v-else class="placeholder">
        <span>📷</span>
      </div>
    </div>
    
    <div class="preview-info">
      <div class="preview-header">
        <h3 class="camera-name">{{ camera.name }}</h3>
        <button
          class="favorite-btn"
          :class="{ active: isFavorite }"
          :aria-label="isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'"
          @click="toggleFavorite"
        >
          <span class="heart">{{ isFavorite ? '♥' : '♡' }}</span>
        </button>
      </div>
      
      <button class="open-btn" @click="emit('open')">
        {{ isTV ? 'OK — Открыть' : 'Открыть' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.preview-card {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--bg-secondary, #1e1e1e);
  border-radius: 16px 16px 0 0;
  padding: 16px;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.3);
  z-index: 1000;
}

.preview-card.is-tv {
  position: absolute;
  bottom: auto;
  left: auto;
  right: 48px;
  top: 50%;
  transform: translateY(-50%);
  width: 320px;
  border-radius: 16px;
}

.close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  color: var(--text-secondary, #b3b3b3);
  cursor: pointer;
  font-size: 16px;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.preview-thumbnail {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  overflow: hidden;
  background: var(--bg-primary, #121212);
  margin-bottom: 12px;
}

.preview-thumbnail img {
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
  font-size: 32px;
  opacity: 0.5;
}

.placeholder.loading span {
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.preview-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.camera-name {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary, #ffffff);
  margin: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.favorite-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: 50%;
}

.favorite-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.heart {
  font-size: 22px;
  color: var(--text-secondary, #b3b3b3);
}

.favorite-btn.active .heart {
  color: var(--favorite, #ff6b6b);
}

.open-btn {
  width: 100%;
  padding: 14px;
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary, #ffffff);
  background: var(--accent, #1db954);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  min-height: 48px;
}

.open-btn:hover {
  opacity: 0.9;
}

.open-btn:focus-visible {
  outline: 2px solid var(--accent, #1db954);
  outline-offset: 4px;
}

@media (min-width: 960px) {
  .camera-name {
    font-size: 20px;
  }
}
</style>
