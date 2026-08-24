# English Reminder — UI/UX Specification

## 1. User Flow

### Screen 1: Welcome

```
┌─────────────────────────────┐
│                             │
│                             │
│     ┌───────────────────┐   │
│     │   ENGLISH         │   │
│     │   REMINDER        │   │
│     │   🇬🇧              │   │
│     └───────────────────┘   │
│                             │
│     ┌───────────────────┐   │
│     │  Tu nombre        │   │
│     │  _______________  │   │
│     └───────────────────┘   │
│                             │
│     ┌───────────────────┐   │
│     │    COMENZAR  Siguiente    │   │
│     └───────────────────┘   │
│                             │
│     Aprende 15 palabras     │
│     cada día en inglés      │
│                             │
└─────────────────────────────┘
```

- Input for username
- Primary CTA button "Comenzar"
- Tagline describing the app purpose

### Screen 2: Session Selection

```
┌─────────────────────────────┐
│  Hola, [Nombre]        Configuración  │
│                             │
│  ┌───────────────────────┐  │
│  │  Advertencia Deudas pendientes │  │
│  │  5 palabras por repasar│  │
│  └───────────────────────┘  │
│                             │
│  ¿Cuántas palabras?         │
│                             │
│  ┌───────────────────────┐  │
│  │      10 palabras      │  │
│  └───────────────────────┘  │
│                             │
│  ┌───────────────────────┐  │
│  │      20 palabras      │  │
│  └───────────────────────┘  │
│                             │
│  ┌───────────────────────┐  │
│  │      30 palabras      │  │
│  └───────────────────────┘  │
│                             │
│  Racha actual: 5 días    │
│                             │
└─────────────────────────────┘
```

- Personalized greeting
- Pending debts alert (if any)
- 3 large session size buttons (10, 20, 30)
- Current streak display
- Settings gear icon

### Screen 3: Word Practice

```
┌─────────────────────────────┐
│  ████████████░░░░░░  4/10   │
│                             │
│                             │
│                             │
│                             │
│        ┌─────────────┐      │
│        │             │      │
│        │    hello    │      │
│        │             │      │
│        └─────────────┘      │
│                             │
│    ┌───────────────────┐    │
│    │  ¿Qué significa?  │    │
│    │  _o toca para ver │    │
│    └───────────────────┘    │
│                             │
│                             │
└─────────────────────────────┘
```

After reveal:

```
┌─────────────────────────────┐
│  ████████████░░░░░░  4/10   │
│                             │
│                             │
│                             │
│                             │
│        ┌─────────────┐      │
│        │             │      │
│        │    hello    │      │
│        │             │      │
│        └─────────────┘      │
│                             │
│     "Hola, saludo"          │
│                             │
│  ┌───────────────────────┐  │
│  │ "Hello, how are you?" │  │
│  └───────────────────────┘  │
│                             │
│  ┌─────┐ ┌─────┐ ┌─────┐  │
│  │ ⭐  │ │ ⭐⭐ │ │⭐⭐⭐│  │
│  │Fácil│ │Media│ │Difícil│  │
│  └─────┘ └─────┘ └─────┘  │
│                             │
└─────────────────────────────┘
```

- Word in English (large, centered)
- "What does it mean?" button or text input
- On reveal: translation + example sentence in English
- 3 difficulty rating buttons with stars

### Screen 4: Session Summary

```
┌─────────────────────────────┐
│                             │
│                             │
│         ¡Éxito!                  │
│                             │
│    ¡Sesión Completada!      │
│                             │
│  ┌───────────────────────┐  │
│  │  10 palabras       │  │
│  │     aprendidas        │  │
│  │                       │  │
│  │  ⏱️ 12 minutos        │  │
│  │                       │  │
│  │  Racha: 6 días     │  │
│  │                       │  │
│  │  ⭐ 7 Fáciles         │  │
│  │  ⭐⭐ 2 Intermedias   │  │
│  │  ⭐⭐⭐ 1 Difícil     │  │
│  └───────────────────────┘  │
│                             │
│  ┌───────────────────────┐  │
│  │   Sesión completada Completada │  │
│  └───────────────────────┘  │
│                             │
│  ┌───────────────────────┐  │
│  │  Inicio Volver al inicio  │  │
│  └───────────────────────┘  │
│                             │
└─────────────────────────────┘
```

- Celebration animation (confetti)
- Words learned count
- Practice time
- Current streak
- Difficulty breakdown
- Back to home button

---

## 2. Color Palette

| Role     | Name          | Hex       | Usage                          |
|----------|---------------|-----------|--------------------------------|
| Primary  | Blue Modern   | `#3B82F6` | Buttons, links, active states  |
| Success  | Green         | `#10B981` | Easy difficulty, streak, check |
| Warning  | Orange        | `#F59E0B` | Medium difficulty, alerts      |
| Danger   | Red           | `#EF4444` | Hard difficulty, errors        |
| Background | Light Gray | `#F3F4F6` | Page background                |
| Text     | Dark Gray     | `#1F2937` | Primary text                   |

---

## 3. Typography

| Element        | Font        | Weight | Size     | Line Height |
|----------------|-------------|--------|----------|-------------|
| Headings       | Inter       | Bold   | 24-32px  | 1.2         |
| Word (English) | Inter       | Black  | 48-64px  | 1.1         |
| Body           | Inter       | Regular| 16-18px  | 1.5         |
| Examples       | Inter       | Italic | 14px     | 1.4         |
| Buttons        | Inter       | SemiBold| 16-18px | 1.0         |

---

## 4. UI Components

### Cards
- Background: `#FFFFFF`
- Border-radius: 12px
- Shadow: `0 2px 8px rgba(0,0,0,0.08)`
- Padding: 16-20px

### Buttons
- Large: 56px height, full width
- Medium: 44px height
- Border-radius: 12px
- Font: Inter SemiBold 16px
- Min touch target: 44x44px

### Progress Bar
- Height: 8px
- Background: `#E5E7EB`
- Fill: `#3B82F6`
- Border-radius: 4px

### Difficulty Badges
| Badge         | BG Color   | Text Color | Stars |
|---------------|------------|------------|-------|
| Easy          | `#D1FAE5`  | `#065F46`  | ⭐    |
| Medium        | `#FEF3C7`  | `#92400E`  | ⭐⭐   |
| Hard          | `#FEE2E2`  | `#991B1B`  | ⭐⭐⭐  |

---

## 5. Animations

| Animation              | Trigger                 | Duration | Easing    |
|------------------------|-------------------------|----------|-----------|
| Flip card              | Reveal meaning          | 0.4s     | ease-out  |
| Slide transition       | Next word               | 0.3s     | ease-in-out|
| Pulse                  | Button hover/tap        | 0.2s     | ease      |
| Confetti               | Session complete        | 2.0s     | linear    |
| Progress bar fill      | Word completed          | 0.5s     | ease-out  |
| Fade in                | Screen load             | 0.3s     | ease-in   |

---

## 6. Responsive Design

### Breakpoints
| Label   | Width    | Columns |
|---------|----------|---------|
| Mobile  | 375px+   | 1       |
| Tablet  | 768px+   | 2       |
| Desktop | 1024px+  | 2-4     |

### Rules
- Mobile-first approach
- Minimum touch target: 44x44px
- Horizontal padding: 16-24px
- Max content width on desktop: 480px (kept phone-like)
- Cards stack vertically on mobile, grid on larger screens

### ASCII Layout Grid (Tablet)

```
┌──────────────────────────────────────────────────────┐
│  ┌─────────────────┐  ┌─────────────────┐           │
│  │                 │  │                 │           │
│  │   word card 1   │  │   word card 2   │           │
│  │                 │  │                 │           │
│  └─────────────────┘  └─────────────────┘           │
│                                                      │
│  ┌─────────────────┐  ┌─────────────────┐           │
│  │                 │  │                 │           │
│  │   word card 3   │  │   word card 4   │           │
│  │                 │  │                 │           │
│  └─────────────────┘  └─────────────────┘           │
└──────────────────────────────────────────────────────┘
```
