import { ref, computed, onMounted, onUnmounted, type Ref } from 'vue';

export interface FocusGridOptions<T> {
  items: Ref<T[]>;
  columns: Ref<number>;
  onFocus?: (item: T, index: number) => void;
  onSelect?: (item: T, index: number) => void;
  onBack?: () => void;
  enabled?: Ref<boolean>;
}

/**
 * D-pad navigation composable for grid layouts
 * Handles arrow keys, Enter, and Back/Escape
 */
export function useFocusGrid<T>(options: FocusGridOptions<T>) {
  const focusIndex = ref(0);
  const enabled = options.enabled ?? ref(true);

  const currentItem = computed(() => options.items.value[focusIndex.value]);
  const itemCount = computed(() => options.items.value.length);

  function moveFocus(delta: number) {
    if (!enabled.value || itemCount.value === 0) return;

    const newIndex = focusIndex.value + delta;

    // Boundary checks
    if (newIndex < 0 || newIndex >= itemCount.value) return;

    // For vertical movement, check if new position exists
    if (Math.abs(delta) > 1 && newIndex >= itemCount.value) {
      return;
    }

    focusIndex.value = newIndex;
    options.onFocus?.(options.items.value[newIndex], newIndex);
  }

  function handleKeydown(e: KeyboardEvent) {
    if (!enabled.value) return;

    const cols = options.columns.value;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        moveFocus(-1);
        break;

      case 'ArrowRight':
        e.preventDefault();
        moveFocus(1);
        break;

      case 'ArrowUp':
        e.preventDefault();
        moveFocus(-cols);
        break;

      case 'ArrowDown':
        e.preventDefault();
        moveFocus(cols);
        break;

      case 'Enter':
      case ' ':
        e.preventDefault();
        if (currentItem.value) {
          options.onSelect?.(currentItem.value, focusIndex.value);
        }
        break;

      case 'Escape':
      case 'Backspace':
        e.preventDefault();
        options.onBack?.();
        break;
    }
  }

  function setFocus(index: number) {
    if (index >= 0 && index < itemCount.value) {
      focusIndex.value = index;
      options.onFocus?.(options.items.value[index], index);
    }
  }

  function resetFocus() {
    focusIndex.value = 0;
    if (itemCount.value > 0) {
      options.onFocus?.(options.items.value[0], 0);
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
  });

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
  });

  return {
    focusIndex,
    currentItem,
    setFocus,
    resetFocus,
    handleKeydown,
  };
}
