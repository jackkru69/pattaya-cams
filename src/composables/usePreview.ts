import { ref } from 'vue';
import { useDebounceFn } from '@vueuse/core';

export interface PreviewOptions {
  debounceMs?: number;
}

/**
 * Preview management composable
 * Handles debounced preview start/stop with single active preview
 */
export function usePreview(options: PreviewOptions = {}) {
  const { debounceMs = 300 } = options;

  const activePreviewId = ref<string | null>(null);
  const activeStreamUrl = ref<string | null>(null);

  const startPreview = useDebounceFn(
    (cameraId: string, streamUrl: string) => {
      activePreviewId.value = cameraId;
      activeStreamUrl.value = streamUrl;
    },
    debounceMs
  );

  function stopPreview() {
    activePreviewId.value = null;
    activeStreamUrl.value = null;
  }

  function isPreviewActive(cameraId: string): boolean {
    return activePreviewId.value === cameraId;
  }

  return {
    activePreviewId,
    activeStreamUrl,
    startPreview,
    stopPreview,
    isPreviewActive,
  };
}
