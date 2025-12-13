import { ref } from 'vue';
import { defineStore } from 'pinia';
import type { Camera } from '@/types';
import { fetchCameras } from '@/services/api';

export const useCameraStore = defineStore('cameras', () => {
  const cameras = ref<Camera[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const selectedCamera = ref<Camera | null>(null);

  async function loadCameras() {
    loading.value = true;
    error.value = null;

    try {
      cameras.value = await fetchCameras();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load cameras';
      console.error('Failed to load cameras:', e);
    } finally {
      loading.value = false;
    }
  }

  function selectCamera(camera: Camera | null) {
    selectedCamera.value = camera;
  }

  function getCameraById(id: string): Camera | undefined {
    return cameras.value.find((c) => c.id === id);
  }

  return {
    cameras,
    loading,
    error,
    selectedCamera,
    loadCameras,
    selectCamera,
    getCameraById,
  };
});
