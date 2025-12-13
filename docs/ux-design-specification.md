---
stepsCompleted: [1, 2, 3, 4, 5]
inputDocuments:
  - docs/prd.md
workflowType: 'ux-design'
lastStep: 0
project_name: 'thai-cams'
user_name: 'Jackkru69'
date: '2025-12-14'
---

# UX Design Specification thai-cams

**Author:** Jackkru69
**Date:** 2025-12-14

---

## Executive Summary

### Project Vision

Thai-cams — персональное медиа-приложение для просмотра городских камер видеонаблюдения Паттайи. Приложение использует TV-first подход с полной поддержкой D-pad навигации, позволяя комфортно просматривать камеры с дивана используя пульт ДУ.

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
