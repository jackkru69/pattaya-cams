---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
inputDocuments: []
documentCounts:
  briefs: 0
  research: 0
  brainstorming: 0
  projectDocs: 0
workflowType: 'prd'
lastStep: 11
project_name: 'pattaya-cams'
user_name: 'Jackkru69'
date: '2025-12-14'
---

# Product Requirements Document - pattaya-cams

**Author:** Jackkru69
**Date:** 2025-12-14

## Executive Summary

Pattaya-cams — персональное медиа-приложение для просмотра городских камер видеонаблюдения Паттайи. Приложение предоставляет удобный интерфейс для навигации по камерам в виде списка с превью и карты с point-to-point навигацией, с возможностью воспроизведения HLS-потоков и сохранения избранных камер.

Приложение разрабатывается для Android (включая Android TV) с полной поддержкой навигации пультом дистанционного управления.

### What Makes This Special

- **TV-first навигация** — полная поддержка управления стрелками/D-pad для комфортного использования на телевизоре
- **Два режима просмотра** — список камер с grid-навигацией и интерактивная карта Паттайи с переходом между маркерами камер
- **Focus-превью** — при фокусе на камере запускается видео-превью
- **Географическая навигация** — быстрый доступ к камерам в знакомых местах города
- **Локальное избранное** — сохранение любимых камер без регистрации

## Project Classification

**Technical Type:** Mobile/TV App (Tauri + Vue 3 + TypeScript)
**Domain:** General / Media-streaming
**Complexity:** Low-Medium
**Project Context:** Greenfield — новый проект

**Целевые платформы:**
- Android Mobile
- Android TV (с пультом ДУ)

**Источник данных:** Pattaya IOC Camera API

## Success Criteria

### User Success

- **Комфортный просмотр с дивана** — переключение камер пультом без необходимости вставать или брать телефон
- **Быстрый доступ к знакомым местам** — найти камеру в интересующем районе Паттайи за несколько нажатий
- **"Вау-момент"** — увидеть знакомое место в реальном времени, переключаясь между камерами как между каналами

### Technical Success

- **Время переключения камеры:** < 3 секунд до начала воспроизведения
- **Focus-превью:** запуск превью при фокусе < 1 секунды
- **Стабильность:** HLS-поток воспроизводится без артефактов и зависаний
- **Отзывчивость навигации:** мгновенный отклик на нажатия D-pad

### Measurable Outcomes

| Метрика | Цель |
|---------|------|
| Время до первого видео | < 5 сек после запуска |
| Переключение между камерами | < 3 сек |
| Навигация по списку/карте | < 100ms отклик |
| Избранное | Сохраняется между сессиями |

## Product Scope

### MVP - Minimum Viable Product

1. **Список камер** — grid-layout с превью, TV-навигация стрелками
2. **Карта Паттайи** — маркеры камер с point-to-point навигацией
3. **HLS-плеер** — воспроизведение потока с базовыми контролами
4. **Избранное** — добавление/удаление камер, хранение в localStorage
5. **Focus-превью** — автозапуск видео при фокусе на элементе
6. **Переключение режимов** — список ↔ карта

### Growth Features (Post-MVP)

- Поиск/фильтрация камер по названию
- История просмотров
- Группировка камер по районам (roles из API)
- Сортировка (по имени, по расстоянию от точки)

### Vision (Future)

- Мульти-просмотр (несколько камер одновременно)
- Запись фрагментов
- Уведомления о событиях (если API поддержит)
- iOS/Desktop версии

## User Journeys

### Journey 1: Вечерний просмотр — поиск знакомого места

Вечер пятницы. Jackkru69 сидит дома и вспоминает свою поездку в Паттайю. Интересно, что сейчас происходит на набережной? Он открывает pattaya-cams на телефоне.

Приложение запускается и сразу показывает **карту Паттайи** с маркерами камер. Jackkru69 двигает карту к знакомому району — Beach Road. Видит несколько маркеров, тапает на один из них. Карточка камеры всплывает снизу с **превью, которое уже воспроизводится**. Видно вечернюю улицу, огни, людей.

"О, тут движуха!" — он нажимает на карточку и камера открывается на **полный экран**. Смотрит пару минут, потом нажимает ❤️ — камера добавлена в избранное. Теперь он знает, куда возвращаться.

**Capabilities revealed:**
- Карта как главный экран
- Point-to-point навигация между маркерами
- Всплывающая карточка с авто-превью
- Ручной переход в fullscreen
- Добавление в избранное одной кнопкой

### Journey 2: Быстрый чек избранных камер

Утро субботы. Jackkru69 за кофе хочет быстро глянуть свои любимые места. Открывает приложение, переключается на **список** — вверху уже его **избранные камеры**.

Фокусируется на первой камере — **превью запускается**. Листает стрелками вниз — превью следующей. Находит интересную, нажимает — fullscreen. Смотрит минуту, возвращается в список, продолжает листать.

**Capabilities revealed:**
- Список с избранными вверху
- Focus-превью при навигации
- Быстрое переключение между камерами
- Возврат в список из fullscreen

### Journey 3: Вечер на диване с пультом (Android TV)

Воскресный вечер. Jackkru69 включает телевизор и запускает pattaya-cams через Android TV. На большом экране открывается **список камер** в grid-формате.

Стрелками на пульте перемещается по сетке — при фокусе на камере **запускается превью**. Переходит вправо, вниз — каждая камера показывает живую картинку. Находит интересную, нажимает OK — **fullscreen на весь телевизор**.

Хочет посмотреть конкретное место — нажимает кнопку переключения на **карту**. Стрелками перепрыгивает между маркерами камер (point-to-point). Находит нужный район, OK — fullscreen.

Включает **фильтр "только избранное"** — на карте остаются только его любимые камеры. Теперь переключение ещё быстрее.

**Capabilities revealed:**
- Grid-layout для TV
- D-pad навигация по списку и карте
- Переключение список ↔ карта
- Фильтр избранного на обоих экранах
- Point-to-point на карте стрелками

### Journey Requirements Summary

| Capability | Journey 1 | Journey 2 | Journey 3 |
|------------|:---------:|:---------:|:---------:|
| Карта с маркерами | ✓ | | ✓ |
| Список камер (grid) | | ✓ | ✓ |
| Избранные вверху списка | | ✓ | ✓ |
| Focus-превью | ✓ | ✓ | ✓ |
| Fullscreen по клику | ✓ | ✓ | ✓ |
| Добавление в избранное | ✓ | | |
| Фильтр избранного | | | ✓ |
| D-pad навигация | | | ✓ |
| Point-to-point карта | ✓ | | ✓ |
| Переключение список/карта | | | ✓ |

## Mobile/TV App Specific Requirements

### Project-Type Overview

Pattaya-cams — кросс-платформенное приложение на Tauri 2, оптимизированное для двух режимов использования:
- **Android Mobile** — сенсорное управление (touch, swipe, tap)
- **Android TV** — управление пультом (D-pad, remote, focus states)

Приложение не публикуется в магазины — распространяется как APK для личного использования.

### Platform Requirements

| Платформа | Минимальная версия | Особенности |
|-----------|-------------------|-------------|
| Android Mobile | API 24 (Android 7.0) | Touch navigation, portrait/landscape |
| Android TV | API 21 (Android 5.0) | Leanback support, D-pad navigation |

**Tauri 2 Android Targets:**
- ARM64-v8a (основной)
- ARMv7 (legacy devices)
- x86_64 (эмуляторы)

### Device Features & Permissions

**Требуемые permissions:**
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

**TV-специфичные features:**
```xml
<uses-feature android:name="android.software.leanback" android:required="false" />
<uses-feature android:name="android.hardware.touchscreen" android:required="false" />
```

**Input Handling:**

| Платформа | Input Type | События |
|-----------|-----------|---------|
| Mobile | Touch | tap, swipe, pinch-zoom (карта) |
| TV | D-pad | KEYCODE_DPAD_*, KEYCODE_ENTER, KEYCODE_BACK |

### Offline Mode Strategy

**Кэширование для быстрого старта:**
- Список камер (JSON) — кэш с TTL 1 час
- Избранное — localStorage (персистентно)
- Последняя позиция карты — localStorage

**Поведение при отсутствии сети:**
- Показать кэшированный список камер
- Индикатор "Нет подключения"
- Превью и стримы недоступны (требуют интернет)
- Retry при восстановлении соединения

### Leanback Integration (Android TV)

**Требуется для TV UX:**
- BrowseSupportFragment паттерн для списка камер
- Focus-based navigation (не touch)
- Overscan-safe margins
- Large touch targets (минимум 48dp)
- High contrast для читаемости с дивана

**Leanback компоненты (или Vue эквиваленты):**
- Grid of cards с focus states
- Details view для камеры
- Playback overlay для fullscreen

### Implementation Considerations

**Adaptive UI Strategy:**
```
if (isTVDevice) {
  → Grid layout с крупными карточками
  → Focus-visible states
  → D-pad event handlers
} else {
  → Touch-optimized cards
  → Swipe gestures
  → Bottom sheet для превью
}
```

**HLS Playback:**
- Использовать hls.js для WebView
- Fallback на native player если доступен
- Adaptive bitrate для разных сетей

**State Management:**
- Vue 3 Composition API + reactive stores
- Pinia для глобального состояния (камеры, избранное)
- localStorage adapter для персистентности

## Project Scoping & Phased Development

### MVP Strategy & Philosophy

**MVP Approach:** Experience MVP — доставить ключевой пользовательский опыт просмотра камер с комфортной навигацией

**Resource Requirements:** Solo developer, 1 проект

**Project Complexity:** Simple MVP — lean scope, существующий API, проверенный стек

### MVP Feature Set (Phase 1)

**Core User Journeys Supported:**
- ✅ Journey 1: Поиск на карте по знакомым местам
- ✅ Journey 2: Быстрый чек избранных камер
- ✅ Journey 3: Просмотр на TV с пультом

**Must-Have Capabilities:**

| # | Feature | Критичность |
|---|---------|-------------|
| 1 | Список камер (grid) | Основной UI |
| 2 | Карта Паттайи с маркерами | Географическая навигация |
| 3 | Point-to-point навигация | TV UX |
| 4 | HLS-плеер (fullscreen) | Core функция |
| 5 | Focus-превью | Engagement |
| 6 | Избранное (localStorage) | Персонализация |
| 7 | Фильтр избранного | Quick access |
| 8 | Переключение список ↔ карта | Flexibility |
| 9 | D-pad навигация | TV support |
| 10 | Offline кэш списка камер | Fast start |

### Post-MVP Features

**Phase 2 (Growth):**
- Поиск/фильтрация камер по названию
- История просмотров
- Группировка камер по районам (roles)
- Сортировка (по имени, по расстоянию)

**Phase 3 (Expansion):**
- Мульти-просмотр (2-4 камеры одновременно)
- Запись фрагментов
- Уведомления о событиях
- iOS/Desktop версии

### Risk Mitigation Strategy

**Technical Risks:**

| Риск | Вероятность | Митигация |
|------|-------------|-----------|
| HLS в Tauri WebView | Medium | Fallback на hls.js, тестирование на реальных устройствах |
| D-pad навигация по карте | Medium | Point-to-point вместо free cursor |
| Производительность превью | Low | Lazy loading, throttle при навигации |

**Resource Risks:**

| Риск | Митигация |
|------|-----------|
| Времени меньше чем планировал | Начать с Mobile, TV добавить позже |
| Сложности с Leanback | Использовать CSS focus states вместо нативных компонентов |

### MVP Success Validation

**MVP считается готовым когда:**
- [ ] Запускается на Android устройстве
- [ ] Загружает список камер из API
- [ ] Отображает камеры на карте
- [ ] Воспроизводит HLS-поток
- [ ] Работает навигация стрелками
- [ ] Избранное сохраняется между сессиями

## Functional Requirements

### Camera Browsing

- **FR1:** User can view a list of all available cameras in grid layout
- **FR2:** User can view camera name and preview thumbnail in the list
- **FR3:** User can scroll through camera list using touch gestures (mobile)
- **FR4:** User can navigate camera list using D-pad arrows (TV)
- **FR5:** User can see favorites displayed at the top of the camera list
- **FR6:** User can filter camera list to show only favorites

### Map Navigation

- **FR7:** User can view all cameras on an interactive map of Pattaya
- **FR8:** User can pan and zoom the map using touch gestures (mobile)
- **FR9:** User can navigate between camera markers using D-pad arrows (TV)
- **FR10:** User can see camera preview when selecting a marker on the map
- **FR11:** User can filter map markers to show only favorite cameras
- **FR12:** System remembers last map position between sessions

### Video Playback

- **FR13:** User can view live HLS video stream from any camera
- **FR14:** User can see video preview when focusing on a camera card
- **FR15:** User can open camera in fullscreen mode
- **FR16:** User can exit fullscreen and return to previous screen
- **FR17:** User can control playback using D-pad (play/pause, back)

### Favorites Management

- **FR18:** User can add any camera to favorites
- **FR19:** User can remove camera from favorites
- **FR20:** System persists favorites between app sessions
- **FR21:** User can toggle favorites filter on/off in list view
- **FR22:** User can toggle favorites filter on/off in map view

### View Mode Switching

- **FR23:** User can switch between list view and map view
- **FR24:** System preserves current filter state when switching views
- **FR25:** User can switch views using on-screen control
- **FR26:** User can switch views using D-pad navigation (TV)

### Data & Connectivity

- **FR27:** System fetches camera list from Pattaya IOC API
- **FR28:** System caches camera list for offline quick start
- **FR29:** System displays cached data when network unavailable
- **FR30:** System shows network status indicator when offline
- **FR31:** System automatically retries when connection restored

### Platform Adaptation

- **FR32:** System detects device type (mobile vs TV)
- **FR33:** System adapts UI layout based on device type
- **FR34:** System adapts input handling based on device type
- **FR35:** System provides visible focus states for TV navigation

## Non-Functional Requirements

### Performance

| NFR | Требование | Метрика |
|-----|------------|---------|
| **NFR1** | Focus-превью запускается быстро | < 1 секунды до начала воспроизведения |
| **NFR2** | Переключение камер отзывчивое | < 3 секунд до начала HLS-потока |
| **NFR3** | Навигация мгновенная | < 100ms отклик на D-pad/touch |
| **NFR4** | Холодный старт приложения быстрый | < 5 секунд до отображения списка камер |
| **NFR5** | Карта отзывчивая | Плавный pan/zoom без фризов |

### Usability (TV-Specific)

| NFR | Требование | Критерий |
|-----|------------|----------|
| **NFR6** | Все элементы доступны с D-pad | 100% функций работают без touch |
| **NFR7** | Видимые focus states | Активный элемент визуально выделен |
| **NFR8** | Читаемость с расстояния | Минимальный размер текста 18sp |
| **NFR9** | Touch targets достаточного размера | Минимум 48dp для интерактивных элементов |
| **NFR10** | Overscan-safe layout | Контент в безопасной зоне TV экрана |

### Integration

| NFR | Требование | Критерий |
|-----|------------|----------|
| **NFR11** | Корректная работа с Pattaya IOC API | Парсинг JSON без ошибок |
| **NFR12** | HLS-стримы воспроизводятся стабильно | Поддержка .m3u8 потоков |
| **NFR13** | Graceful degradation при ошибках API | Показ кэша, информативное сообщение |

### Reliability

| NFR | Требование | Критерий |
|-----|------------|----------|
| **NFR14** | Работа при нестабильном интернете | Автоматический retry при восстановлении |
| **NFR15** | Сохранность избранного | localStorage персистентен между сессиями |
| **NFR16** | Стабильность видеоплеера | Нет крашей при потере потока |
