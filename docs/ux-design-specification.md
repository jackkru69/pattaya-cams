---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
inputDocuments:
  - docs/prd.md
workflowType: 'ux-design'
lastStep: 10
project_name: 'pattaya-cams'
user_name: 'Jackkru69'
date: '2025-12-14'
status: 'complete'
---

# UX Design Specification pattaya-cams

**Author:** Jackkru69
**Date:** 2025-12-14

---

## Executive Summary

### Project Vision

Pattaya-cams — персональное медиа-приложение для просмотра городских камер видеонаблюдения Паттайи. Приложение использует TV-first подход с полной поддержкой D-pad навигации, позволяя комфортно просматривать камеры с дивана используя пульт ДУ.

**Платформы:** Android Mobile + Android TV
**Подход:** Dual-platform adaptive UI

### Target Users

**Primary User:** Jackkru69 (персональный проект)

**User Context:**
- Знает Паттайю лично, хочет видеть знакомые места
- Использует на мобильном телефоне и телевизоре
- На TV управляет пультом (D-pad)
- Хочет быстро переключаться между камерами

**User Scenarios:**
1. Мобильный — поиск камеры на карте по знакомым местам
2. TV — листание камер с дивана с пультом
3. Оба — быстрый доступ к избранным камерам

### Key Design Challenges

| Challenge | Описание | UX Approach |
|-----------|----------|-------------|
| Dual-platform UX | Один UI для touch и D-pad | Adaptive layouts + shared components |
| TV-first navigation | Focus states, overscan, large targets | Visible focus rings, 48dp+ targets |
| Map on TV | D-pad не работает как мышь | Point-to-point navigation between markers |
| Focus-preview | Автозапуск видео при фокусе | Delayed start, throttling, preload |
| Mode switching | Плавное переключение список ↔ карта | Persistent state, smooth transitions |

### Design Opportunities

| Opportunity | Потенциал |
|-------------|-----------|
| Netflix-like grid | Знакомый паттерн для TV browsing — low learning curve |
| Instant preview | Engagement через живую картинку при фокусе |
| Spatial navigation | Карта как "виртуальное путешествие" по знакомому городу |
| One-hand mobile | Оптимизация для использования одной рукой на мобильном |

## Core User Experience

### Defining Experience

**Core User Action:** "Найти камеру → Увидеть превью → Открыть на весь экран"

Это core loop который повторяется снова и снова. Всё остальное — поддержка этого действия.

**Core Loop:**
1. Browse (list/map) → Focus on camera
2. See live preview → Decide if interesting
3. Open fullscreen → Watch
4. Return → Repeat

### Platform Strategy

| Платформа | Input | Primary Pattern |
|-----------|-------|-----------------|
| Android Mobile | Touch | Scroll list / Pan map → Tap → Fullscreen |
| Android TV | D-pad | Navigate grid → Focus preview → OK → Fullscreen |

**Общий подход:** Adaptive UI с shared компонентами, разным input handling

**Platform-Specific Considerations:**
- **Mobile:** Bottom sheet for camera preview, swipe gestures, pinch-to-zoom on map
- **TV:** Grid layout, visible focus states, overscan-safe margins, remote-friendly targets

### Effortless Interactions

| Interaction | Effortless Goal | Target Metric |
|-------------|-----------------|---------------|
| Focus → Preview | Мгновенный старт живой картинки | < 1 сек |
| Navigate Grid | Плавное перемещение без задержек | < 100ms response |
| Open Fullscreen | Один tap/OK — камера на весь экран | Single action |
| Find on Map | Point-to-point — камера всегда в фокусе | No cursor needed |
| Switch Cameras | Быстрое переключение без возврата в меню | < 3 сек to new stream |

### Critical Success Moments

| Moment | Why Critical | Success Indicator |
|--------|--------------|-------------------|
| Первое превью | "Вау, это работает!" — валидация продукта | User sees live video |
| Переход к fullscreen | Камера должна заиграть сразу | Stream starts < 3 sec |
| D-pad на TV | Первое нажатие стрелки — работает ли навигация | Focus moves smoothly |
| Карта на TV | Point-to-point без курсора — интуитивно? | User finds camera by location |

### Experience Principles

1. **Focus = Preview** — если элемент в фокусе, он уже показывает живое видео
2. **One Action Away** — fullscreen всегда в одном действии (tap/OK)
3. **TV-first, Mobile-ready** — проектируем для D-pad, адаптируем для touch
4. **Instant Feedback** — каждое действие даёт мгновенный visual response

## Desired Emotional Response

### Primary Emotional Goals

**Core Emotion:** Расслабление + Ностальгия

Ты лежишь на диване, смотришь знакомые места Паттайи, вспоминаешь поездку. Нет спешки, нет задач — просто погружение в атмосферу города.

**Supporting Feelings:**

| Эмоция | Когда возникает |
|--------|-----------------|
| Узнавание | "О, это же Walking Street!" — увидел знакомое место |
| Контроль | Переключаю камеры когда хочу, как хочу |
| Открытие | "Интересно, а что там?" — исследование новых камер |
| Спокойствие | Нет спешки, просто смотрю что происходит |

### Emotional Journey Mapping

| Stage | Target Emotion | UX Support |
|-------|----------------|------------|
| Открыл приложение | Предвкушение | Быстрый старт, сразу камеры |
| Нашёл камеру | Узнавание | Превью показывает знакомое место |
| Смотрю fullscreen | Погружение | Чистый интерфейс, только видео |
| Переключаю камеры | Контроль | Плавные переходы |
| Закрываю | Удовлетворение | "Классно посмотрел" |

### Emotions to Avoid

| Избегать | Как предотвратить |
|----------|-------------------|
| Ожидание | Мгновенные превью, быстрая загрузка |
| Потерянность | Чёткая навигация, понятные controls |
| Разочарование | Graceful fallback если камера недоступна |

### Design Implications

| Эмоция | UX Approach |
|--------|-------------|
| Расслабление | Тёмная тема, минимум UI, плавные анимации |
| Ностальгия | Карта как знакомый город, узнаваемые места |
| Контроль | Мгновенный отклик, предсказуемая навигация |
| Открытие | Возможность "бродить" по карте |

### Emotional Design Principles

1. **Calm over Busy** — минимум визуального шума, фокус на контенте
2. **Predictable Delight** — каждое действие приводит к ожидаемому результату
3. **Graceful Degradation** — ошибки не ломают настроение, есть fallback
4. **Immersive Fullscreen** — fullscreen = полное погружение, UI исчезает

---

## Information Architecture

### Screen Hierarchy

```
App
├── Home (List View) [default]
│   ├── Camera Grid
│   │   ├── Favorites Section (if any)
│   │   └── All Cameras Section
│   ├── View Toggle (List ↔ Map)
│   └── Filter Toggle (All ↔ Favorites only)
│
├── Map View
│   ├── Map Canvas (Leaflet/MapLibre)
│   ├── Camera Markers
│   ├── Camera Preview Card (bottom sheet)
│   ├── View Toggle
│   └── Filter Toggle
│
└── Fullscreen Player
    ├── Video Stream
    ├── Camera Info Overlay (auto-hide)
    ├── Favorite Toggle
    └── Back Navigation
```

### Navigation Flow

```
┌─────────────┐     Toggle      ┌─────────────┐
│  List View  │ ◄────────────► │  Map View   │
└──────┬──────┘                 └──────┬──────┘
       │                               │
       │ Select Camera                 │ Select Marker
       ▼                               ▼
┌─────────────────────────────────────────────┐
│              Fullscreen Player              │
└─────────────────────────────────────────────┘
       │
       │ Back
       ▼
┌─────────────────────────────────────────────┐
│         Previous View (List or Map)         │
└─────────────────────────────────────────────┘
```

### Navigation Matrix (TV D-pad)

| Current Screen | ← Left | → Right | ↑ Up | ↓ Down | OK/Enter | Back |
|----------------|--------|---------|------|--------|----------|------|
| List View | Prev camera | Next camera | Row up | Row down | Open fullscreen | Exit app |
| Map View | Prev marker | Next marker | Prev marker | Next marker | Open fullscreen | List view |
| Fullscreen | — | — | — | — | Play/Pause | Exit to prev |
| Preview Card | — | — | — | — | Open fullscreen | Close card |

### Focus Order

**List View (Grid):**
```
[Filter] → [View Toggle] → [Camera 1] → [Camera 2] → ... → [Camera N]
                                ↓
                          [Row 2 Camera 1] → ...
```

**Map View:**
```
[Filter] → [View Toggle] → [Marker 1] → [Marker 2] → ... → [Marker N]
                                          (sorted by position)
```

---

## UI Components Library

### Camera Card

**Purpose:** Display single camera in grid with preview capability

**States:**
| State | Visual Treatment |
|-------|------------------|
| Default | Thumbnail + Name, muted colors |
| Focused | Bright border, scale 1.05, live preview starts |
| Selected | Primary color border |
| Favorite | Heart icon visible |
| Error | Placeholder image, error icon |
| Loading | Skeleton/shimmer |

**Anatomy:**
```
┌─────────────────────────────┐
│                             │
│    [Video Preview /         │
│     Thumbnail]              │
│                             │
├─────────────────────────────┤
│ Camera Name           [♥]   │
└─────────────────────────────┘
```

**Dimensions:**
- Mobile: 160x120px video, card 160x150px
- TV: 320x180px video, card 320x220px (16:9)

### Map Marker

**Purpose:** Indicate camera position on map

**States:**
| State | Visual |
|-------|--------|
| Default | Pin icon, secondary color |
| Focused | Enlarged pin, primary color, pulse animation |
| Favorite | Heart-decorated pin |
| Clustered | Number badge showing count |

### Preview Card (Map)

**Purpose:** Show camera details when marker selected on map

**Mobile (Bottom Sheet):**
```
┌─────────────────────────────────────┐
│  ══════════════  (drag handle)      │
├─────────────────────────────────────┤
│ [Live Preview Video]                │
│                                     │
├─────────────────────────────────────┤
│ Camera Name                    [♥]  │
│ Location description                │
├─────────────────────────────────────┤
│        [Open Fullscreen]            │
└─────────────────────────────────────┘
```

**TV (Side Panel):**
```
┌──────────────────┐
│ [Live Preview]   │
│                  │
├──────────────────┤
│ Camera Name  [♥] │
│ Location         │
├──────────────────┤
│ [OK to Open]     │
└──────────────────┘
```

### Toggle Button

**Purpose:** Switch between List/Map views, Filter on/off

**States:** Default, Focused, Active, Disabled

**Variants:**
- View Toggle: 📋 List | 🗺️ Map
- Filter Toggle: All | ⭐ Favorites

### Fullscreen Player

**Anatomy:**
```
┌─────────────────────────────────────────────┐
│                                             │
│                                             │
│            [HLS Video Stream]               │
│                                             │
│                                             │
├─────────────────────────────────────────────┤
│ ← Back    Camera Name              [♥] Fav  │  ← Auto-hide overlay
└─────────────────────────────────────────────┘
```

**Overlay Behavior:**
- Show on any input (touch/D-pad)
- Auto-hide after 3 seconds of inactivity
- Always visible on pause

### Loading States

| Component | Loading Treatment |
|-----------|-------------------|
| Camera Card | Skeleton with shimmer |
| Preview | Spinner over thumbnail |
| Fullscreen | Central spinner + "Loading..." |
| Map | Skeleton markers |

### Error States

| Error | Display |
|-------|---------|
| Camera offline | "Камера недоступна" + retry button |
| Network error | "Нет подключения" + cached data indicator |
| Stream error | "Ошибка воспроизведения" + retry |

---

## Interaction Design

### Focus-Preview Behavior

```
Focus on Camera Card
        │
        ▼ (300ms delay)
Start loading HLS preview
        │
        ▼ (stream ready)
Play muted preview
        │
        ▼ (focus lost OR 15 sec timeout)
Stop preview, show thumbnail
```

**Throttling:**
- Min 300ms between preview starts (debounce rapid navigation)
- Max 1 active preview at a time
- Preload next camera in navigation direction

### D-pad Navigation (TV)

**Grid Navigation:**
```
Current: [C]

    [A] [B] [C] [D] [E]
    [F] [G] [H] [I] [J]

← : Move to [B]
→ : Move to [D]
↑ : Move to item above (wrap to last row if top)
↓ : Move to [H]
```

**Map Point-to-Point:**
- Markers sorted by geographic position
- ← → : Navigate to nearest marker horizontally
- ↑ ↓ : Navigate to nearest marker vertically
- Visual path shows navigation direction

### Gestures (Mobile)

| Gesture | Action |
|---------|--------|
| Tap | Select camera / Open fullscreen |
| Long press | Toggle favorite |
| Swipe horizontal | Scroll grid |
| Pinch | Zoom map |
| Pan | Move map |
| Swipe down (preview) | Dismiss preview card |

### Transitions

| Transition | Duration | Easing |
|------------|----------|--------|
| Focus scale | 150ms | ease-out |
| View switch | 300ms | ease-in-out |
| Preview appear | 200ms | ease-out |
| Fullscreen enter | 250ms | ease-in |
| Overlay fade | 200ms | linear |

### Keyboard Shortcuts (Dev/Debug)

| Key | Action |
|-----|--------|
| M | Toggle Map/List |
| F | Toggle Favorites filter |
| Space | Play/Pause |
| Esc | Back/Exit fullscreen |

---

## Visual Design

### Color Palette

**Dark Theme (Primary):**

| Token | Value | Usage |
|-------|-------|-------|
| `--bg-primary` | #121212 | Main background |
| `--bg-secondary` | #1E1E1E | Cards, panels |
| `--bg-elevated` | #2D2D2D | Focused elements |
| `--text-primary` | #FFFFFF | Headings, labels |
| `--text-secondary` | #B3B3B3 | Descriptions |
| `--accent` | #1DB954 | Focus rings, active states |
| `--accent-soft` | #1DB95433 | Subtle highlights |
| `--error` | #FF5252 | Errors |
| `--favorite` | #FF6B6B | Heart icon |

### Typography

**Font Family:** System default (Roboto on Android)

| Style | Size (Mobile) | Size (TV) | Weight |
|-------|---------------|-----------|--------|
| Heading | 20sp | 32sp | 600 |
| Card Title | 14sp | 20sp | 500 |
| Body | 14sp | 18sp | 400 |
| Caption | 12sp | 16sp | 400 |

**TV Readability:** Minimum 18sp for any text readable from 3m distance

### Spacing & Layout

**Grid System:**
- Base unit: 8dp
- Card gap: 16dp (mobile), 24dp (TV)
- Screen padding: 16dp (mobile), 48dp (TV overscan-safe)

**TV Safe Area:**
```
┌────────────────────────────────────────┐
│ ┌────────────────────────────────────┐ │
│ │                                    │ │ ← 48dp margin
│ │        Safe Content Area           │ │
│ │                                    │ │
│ └────────────────────────────────────┘ │
└────────────────────────────────────────┘
   ↑ 48dp margin (5% of screen)
```

### Focus States

**TV Focus Ring:**
```css
.focused {
  outline: 3px solid var(--accent);
  outline-offset: 4px;
  transform: scale(1.05);
  box-shadow: 0 8px 24px rgba(0,0,0,0.4);
}
```

**Visual Hierarchy on Focus:**
1. Scale up (1.05x)
2. Bright border (accent color)
3. Elevated shadow
4. Preview starts playing

### Icons

| Icon | Usage | Size |
|------|-------|------|
| ♥ (heart filled) | In favorites | 24dp |
| ♡ (heart outline) | Not in favorites | 24dp |
| 📋 | List view | 24dp |
| 🗺️ | Map view | 24dp |
| ⭐ | Favorites filter | 24dp |
| ← | Back navigation | 24dp |
| ⚠️ | Error state | 32dp |

---

## Accessibility

### TV Accessibility

| Requirement | Implementation |
|-------------|----------------|
| Focus visibility | 3px accent border + scale |
| Focus order | Logical left-to-right, top-to-bottom |
| Minimum target size | 48dp × 48dp |
| Color contrast | 4.5:1 for text on backgrounds |
| No color-only indicators | Icons + color for states |

### Screen Reader Support (TalkBack)

**Content Descriptions:**
```
Camera Card: "Камера {name}, {favorite status}. Нажмите для просмотра"
Favorite Button: "Добавить в избранное" / "Удалить из избранного"
View Toggle: "Переключить на карту" / "Переключить на список"
```

### Motion Sensitivity

- `prefers-reduced-motion`: Disable preview auto-play, reduce transitions
- All animations < 300ms
- No flashing content

### Keyboard Navigation

Full app functionality available via D-pad:
- All interactive elements focusable
- Logical tab order
- Visible focus indicator always
- No keyboard traps

---

## Design Artifacts

### Required Wireframes

| Screen | Platform | Priority |
|--------|----------|----------|
| List View (Grid) | Mobile | P1 |
| List View (Grid) | TV | P1 |
| Map View | Mobile | P1 |
| Map View | TV | P1 |
| Fullscreen Player | Both | P1 |
| Camera Card States | Both | P1 |
| Error States | Both | P2 |
| Loading States | Both | P2 |

### Component Specifications

| Component | Deliverable |
|-----------|-------------|
| Camera Card | Size, spacing, states diagram |
| Map Marker | Icon variants, focus animation |
| Preview Card | Mobile bottom sheet, TV side panel |
| Player Overlay | Layout, auto-hide timing |
| Toggle Buttons | Variants, states |

### Prototype Flows

1. **Browse & Play Flow:** List → Focus preview → Fullscreen → Back
2. **Map Navigation Flow:** Map → Marker focus → Preview → Fullscreen
3. **Favorites Flow:** Add favorite → Filter favorites → Quick access

### Design Token Export

Export CSS custom properties for:
- Colors (dark theme)
- Typography scale
- Spacing units
- Border radii
- Shadow values
- Transition timings

---

## Implementation Notes

### CSS Framework Recommendations

- Use CSS Grid for camera list layout
- CSS custom properties for theming
- `:focus-visible` for keyboard/D-pad focus
- `@media (prefers-reduced-motion)` for accessibility

### Focus Management

```typescript
// TV navigation focus trap example
const grid = useFocusGrid({
  columns: isTV ? 4 : 2,
  wrap: true,
  onFocus: (camera) => startPreview(camera),
  onBlur: (camera) => stopPreview(camera)
});
```

### Performance Considerations

- Lazy load camera thumbnails (intersection observer)
- Debounce preview start on rapid navigation
- Use `will-change: transform` for focused cards
- Limit concurrent HLS connections to 1 (preview) + 1 (fullscreen)
