import { ref, watch, onUnmounted, type Ref } from 'vue';
import Hls from 'hls.js';

export interface HlsPlayerOptions {
  autoplay?: boolean;
  muted?: boolean;
}

/**
 * HLS Player composable
 * Handles HLS.js integration for video playback
 */
export function useHlsPlayer(
  videoRef: Ref<HTMLVideoElement | null>,
  options: HlsPlayerOptions = {}
) {
  const { autoplay = true, muted = true } = options;

  const hls = ref<Hls | null>(null);
  const isLoading = ref(false);
  const isPlaying = ref(false);
  const error = ref<string | null>(null);

  function loadStream(url: string) {
    if (!videoRef.value) {
      console.warn('Video element not ready');
      return;
    }

    console.log('Loading stream:', url);

    // Cleanup previous instance
    destroy();

    isLoading.value = true;
    error.value = null;

    if (Hls.isSupported()) {
      console.log('Using HLS.js');
      
      hls.value = new Hls({
        enableWorker: false,
        lowLatencyMode: false,
        backBufferLength: 30,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
      });

      hls.value.loadSource(url);
      hls.value.attachMedia(videoRef.value);

      hls.value.on(Hls.Events.MANIFEST_PARSED, () => {
        console.log('HLS manifest parsed');
        isLoading.value = false;
        if (autoplay && videoRef.value) {
          videoRef.value.muted = muted;
          videoRef.value.play().catch((e) => {
            console.warn('Autoplay blocked:', e);
          });
        }
      });

      hls.value.on(Hls.Events.ERROR, (_, data) => {
        console.error('HLS error:', data.type, data.details, data);
        if (data.fatal) {
          isLoading.value = false;
          error.value = `Stream error: ${data.details}`;
          
          // Try to recover
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            console.log('Trying to recover from network error...');
            hls.value?.startLoad();
          } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            console.log('Trying to recover from media error...');
            hls.value?.recoverMediaError();
          }
        }
      });

      hls.value.on(Hls.Events.FRAG_LOADED, () => {
        console.log('Fragment loaded');
      });

    } else if (videoRef.value.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari native HLS support
      console.log('Using native HLS');
      videoRef.value.src = url;
      videoRef.value.muted = muted;
      
      videoRef.value.addEventListener('loadedmetadata', () => {
        console.log('Native HLS loaded');
        isLoading.value = false;
        if (autoplay) {
          videoRef.value?.play().catch(() => {});
        }
      });

      videoRef.value.addEventListener('error', (e) => {
        console.error('Native HLS error:', e);
        isLoading.value = false;
        error.value = 'Stream error';
      });
    } else {
      error.value = 'HLS not supported';
      isLoading.value = false;
      console.error('HLS not supported in this browser');
    }
  }

  function destroy() {
    if (hls.value) {
      hls.value.destroy();
      hls.value = null;
    }
    if (videoRef.value) {
      videoRef.value.pause();
      videoRef.value.removeAttribute('src');
      videoRef.value.load();
    }
    isPlaying.value = false;
    isLoading.value = false;
  }

  function play() {
    videoRef.value?.play().catch((e) => {
      console.warn('Play failed:', e);
    });
  }

  function pause() {
    videoRef.value?.pause();
  }

  function togglePlay() {
    if (videoRef.value?.paused) {
      play();
    } else {
      pause();
    }
  }

  // Track playing state
  watch(videoRef, (el) => {
    if (el) {
      el.addEventListener('play', () => (isPlaying.value = true));
      el.addEventListener('pause', () => (isPlaying.value = false));
      el.addEventListener('error', (e) => {
        console.error('Video element error:', e);
      });
    }
  });

  onUnmounted(() => {
    destroy();
  });

  return {
    loadStream,
    destroy,
    play,
    pause,
    togglePlay,
    isLoading,
    isPlaying,
    error,
  };
}
