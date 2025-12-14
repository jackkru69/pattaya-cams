# Tech-Spec: Camera List Virtualization & Placeholder Previews

**Created:** 2025-12-14
**Status:** Ready for Development

## Overview

### Problem Statement

Current camera grid renders all camera cards in DOM simultaneously, causing performance issues with large camera lists. Additionally, the snapshot capture system doesn't work due to CORS restrictions on HLS streams from the Pattaya IOC API.

### Solution

1. Remove broken snapshot capture logic
2. Use placeholder icons for camera thumbnails
3. Show live video preview only on hover/focus (already implemented via VideoPreview)
4. Implement virtual scrolling using VueUse's `useVirtualList`

### Scope

**In Scope:**
- Remove useSnapshot composable usage from CameraCard
- Simplify CameraCard to show placeholder by default
- Add virtual scrolling to CameraGrid
- Preserve existing hover/focus VideoPreview behavior

**Out of Scope:**
- Server-side thumbnail generation
- Actual screenshot capture from streams
- Changes to VideoPreview component

## Context for Development

### Codebase Patterns

- Vue 3 Composition API with `<script setup lang="ts">`
- Pinia stores for state management
- Composables in `src/composables/`
- CSS variables for theming (--bg-primary, --text-primary, etc.)
- Tauri desktop app

### Files to Reference

- `src/components/camera/CameraCard.vue` - Remove snapshot logic
- `src/components/camera/CameraGrid.vue` - Add virtualization
- `src/composables/useSnapshot.ts` - Can be deleted or kept for future
- `src/composables/index.ts` - Update exports if needed

### Technical Decisions

1. **VueUse `useVirtualList`** - Already in dependencies, lightweight, fits Vue 3 patterns
2. **Keep VideoPreview as-is** - Hover/focus live preview already works
3. **Placeholder approach** - Simple icon/text, no external assets needed

## Implementation Plan

### Tasks

- [ ] Task 1: Simplify CameraCard - remove snapshot imports and logic, always show placeholder
- [ ] Task 2: Add useVirtualList to CameraGrid for virtual scrolling
- [ ] Task 3: Adjust CameraGrid styles for virtual list container
- [ ] Task 4: Test with full camera list, verify hover/focus preview still works
- [ ] Task 5: Clean up unused snapshot exports from composables/index.ts (optional)

### Acceptance Criteria

- [ ] AC1: Camera cards show placeholder icon by default (no loading state, no snapshot capture)
- [ ] AC2: Hovering/focusing a camera card shows live VideoPreview
- [ ] AC3: Only visible camera cards are rendered in DOM (virtual scrolling)
- [ ] AC4: Scrolling through camera list is smooth
- [ ] AC5: No console errors related to snapshot capture

## Additional Context

### Dependencies

- `@vueuse/core` (already installed) - useVirtualList

### Testing Strategy

1. Manual test with full camera list (~100+ cameras)
2. Verify DOM only contains visible cards (inspect element)
3. Test hover/focus preview functionality
4. Test keyboard navigation (TV mode)

### Notes

- useVirtualList requires fixed item height - camera cards have aspect-ratio 16:9, need to calculate based on grid column width
- May need to switch to `useVirtualizer` from @tanstack/virtual if VueUse doesn't support grid layout well
- Alternative: CSS `content-visibility: auto` for simpler virtualization without library
