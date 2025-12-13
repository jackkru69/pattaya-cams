<script setup lang="ts">
import { ref, watch, nextTick, onUnmounted } from 'vue';
import { useHlsPlayer } from '@/composables/useHlsPlayer';

const props = defineProps<{
  streamUrl: string;
  active?: boolean;
}>();

const videoRef = ref<HTMLVideoElement | null>(null);
const { loadStream, destroy, isLoading, error } = useHlsPlayer(videoRef, {
  autoplay: true,
  muted: true,
});

// Load stream when active and URL provided
watch(
  () => [props.active, props.streamUrl] as const,
  async ([active, url]) => {
    if (active && url) {
      await nextTick();
      // Small delay to ensure video element is ready
      setTimeout(() => {
        if (videoRef.value) {
          console.log('Preview: Loading stream', url);
          loadStream(url);
        }
      }, 50);
    } else {
      destroy();
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  destroy();
});
</script>

<template>
  <div class="video-preview">
    <video
      ref="videoRef"
      class="preview-video"
      muted
      autoplay
      playsinline
      :poster="undefined"
    />
    
    <div v-if="isLoading" class="loading-overlay">
      <span class="spinner">⏳</span>
    </div>
    
    <div v-if="error" class="error-overlay">
      <span class="error-icon">⚠️</span>
    </div>
  </div>
</template>

<style scoped>
.video-preview {
  position: absolute;
  inset: 0;
  background: var(--bg-primary, #121212);
}

.preview-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.loading-overlay,
.error-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
}

.spinner {
  font-size: 24px;
  animation: pulse 1s infinite;
}

.error-icon {
  font-size: 24px;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
