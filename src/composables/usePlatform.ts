import { ref, computed, onMounted, onUnmounted } from 'vue';

/**
 * Platform detection composable
 * Detects if running on TV (large screen + no touch) or Mobile
 */
export function usePlatform() {
  const windowWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 0);
  const hasTouch = ref(typeof window !== 'undefined' && 'ontouchstart' in window);

  // TV: large screen (960px+) without touch capability
  const isTV = computed(() => {
    return windowWidth.value >= 960 && !hasTouch.value;
  });

  const isMobile = computed(() => !isTV.value);

  // Grid columns based on platform
  const gridColumns = computed(() => (isTV.value ? 4 : 2));

  // Safe margin for TV overscan
  const safeMargin = computed(() => (isTV.value ? 48 : 16));

  // Card dimensions
  const cardWidth = computed(() => (isTV.value ? 320 : 160));
  const cardHeight = computed(() => (isTV.value ? 220 : 150));

  // Handle window resize
  function handleResize() {
    windowWidth.value = window.innerWidth;
  }

  onMounted(() => {
    window.addEventListener('resize', handleResize);
  });

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize);
  });

  return {
    isTV,
    isMobile,
    hasTouch,
    gridColumns,
    safeMargin,
    cardWidth,
    cardHeight,
  };
}
