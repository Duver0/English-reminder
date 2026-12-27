# SPEC.md - English Reminder

> Documento original. El guardado de datos, las cuentas y la repetición espaciada actuales están en el [README](README.md).

## 1. Resumen del Proyecto

**English Reminder** es una Progressive Web App (PWA) diseñada para ayudar a jóvenes y adultos a aprender vocabulario en inglés mediante práctica diaria con repetición espaciada, con una base de 300 palabras predefinidas en 15 categorías.

| Característica | Detalle |
|---|---|
| Tipo | Progressive Web App |
| Público | Jóvenes y adultos |
| Persistencia | Solo `localStorage` (sin backend) |
| Deploy | GitHub Pages |
| Frameworks | Vanilla JavaScript (sin dependencias externas) |

---

## 2. Flujo de Usuario

### 2.1 Pantalla de Bienvenida

```
┌─────────────────────────────┐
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
│     │    COMENZAR  Flecha    │   │
│     └───────────────────┘   │
│                             │
│     Aprende 15 palabras     │
│     cada día en inglés      │
│                             │
└─────────────────────────────┘
```

- Formulario con input para nombre de usuario
- Botón CTA principal "Comenzar"
- Tagline describiendo el propósito de la app
- Se muestra solo la primera vez

### 2.2 Pantalla de Selección de Sesión

```
┌─────────────────────────────┐
│  Hola, [Nombre]        Configuración │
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

- Saludo personalizado con nombre
- Alerta de deudas pendientes (si existen)
- 3 botones de tamaño de sesión: 10, 20, 30 palabras
- Indicador de racha actual
- Icono de configuración (Configuración)

### 2.3 Pantalla de Práctica

**Estado inicial — Palabra oculta:**

```
┌─────────────────────────────┐
│  ████████████░░░░░░  4/10   │
│                             │
│        ┌─────────────┐      │
│        │    hello    │      │
│        └─────────────┘      │
│                             │
│    ┌───────────────────┐    │
│    │  ¿Qué significa?  │    │
│    │  o toca para ver  │    │
│    └───────────────────┘    │
└─────────────────────────────┘
```

**Estado revelado — Respuesta visible:**

```
┌─────────────────────────────┐
│  ████████████░░░░░░  4/10   │
│                             │
│        ┌─────────────┐      │
│        │    hello    │      │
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
└─────────────────────────────┘
```

- Palabra en inglés (grande, centrada)
- Botón "¿Qué significa?" para revelar traducción
- Al revelar: traducción + oración de ejemplo en inglés
- 3 botones de clasificación de dificultad con estrellas
- Barra de progreso de la sesión

### 2.4 Pantalla de Resumen

```
┌─────────────────────────────┐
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
│  │  Inicio                │  │
│  └───────────────────────┘  │
└─────────────────────────────┘
```

- Animación de celebración (confetti)
- Conteo de palabras aprendidas
- Tiempo de práctica
- Racha actual actualizada
- Desglose por dificultad
- Botón "Volver al inicio"

---

## 3. Arquitectura de Datos

### 3.1 Schema de localStorage

La app almacena toda su información en un único objeto bajo la clave `englishReminder_data`:

```json
{
  "user": {
    "name": "string",
    "createdAt": "2026-08-21T10:00:00.000Z",
    "lastActivity": "2026-08-21T18:30:00.000Z"
  },
  "words": [
    {
      "id": "word_001",
      "english": "hello",
      "spanish": "hola",
      "category": "greetings",
      "difficulty": "easy",
      "repetitionLevel": 1,
      "nextReview": "2026-09-04T00:00:00.000Z",
      "timesReviewed": 0,
      "correctAnswers": 0,
      "createdAt": "2026-08-21T10:00:00.000Z"
    }
  ],
  "sessions": [
    {
      "id": "session_001",
      "date": "2026-08-21",
      "wordsStudied": ["word_001", "word_002", "word_003"],
      "completed": true,
      "wordsWithDifficulty": ["word_003"],
      "duration": 15,
      "score": 85
    }
  ],
  "stats": {
    "totalWordsLearned": 0,
    "totalSessions": 0,
    "totalDaysActive": 0,
    "currentStreak": 0,
    "longestStreak": 0,
    "averageScore": 0,
    "wordsMastered": 0,
    "lastSessionDate": null
  },
  "settings": {
    "dailyWordCount": 10,
    "notificationsEnabled": true,
    "notificationTime": "09:00",
    "language": "es"
  },
  "debts": {
    "count": 0,
    "maxDebts": 5,
    "history": []
  }
}
```

### 3.2 Funciones de Utilidad

#### generateId()
```javascript
function generateId(prefix = '') {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  return prefix ? `${prefix}_${timestamp}_${random}` : `${timestamp}_${random}`;
}
```

#### validateSchema()
Valida que la estructura de datos sea correcta antes de cargarla desde localStorage.

```javascript
function validateSchema(data) {
  const requiredKeys = ['user', 'words', 'sessions', 'stats', 'settings', 'debts'];
  for (const key of requiredKeys) {
    if (!(key in data)) {
      return { valid: false, error: `Missing key: ${key}` };
    }
  }
  if (!data.user.name || typeof data.user.name !== 'string') {
    return { valid: false, error: 'Invalid user name' };
  }
  if (!Array.isArray(data.words)) {
    return { valid: false, error: 'Words must be an array' };
  }
  if (!Array.isArray(data.sessions)) {
    return { valid: false, error: 'Sessions must be an array' };
  }
  const validDifficulties = ['easy', 'intermediate', 'difficult'];
  for (const word of data.words) {
    if (!validDifficulties.includes(word.difficulty)) {
      return { valid: false, error: `Invalid difficulty for word: ${word.id}` };
    }
  }
  return { valid: true };
}
```

#### initializeData()
Crea la estructura inicial para un usuario nuevo.

```javascript
function initializeData(userName) {
  return {
    user: {
      name: userName,
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString()
    },
    words: [],
    sessions: [],
    stats: {
      totalWordsLearned: 0,
      totalSessions: 0,
      totalDaysActive: 0,
      currentStreak: 0,
      longestStreak: 0,
      averageScore: 0,
      wordsMastered: 0,
      lastSessionDate: null
    },
    settings: {
      dailyWordCount: 10,
      notificationsEnabled: true,
      notificationTime: '09:00',
      language: 'es'
    },
    debts: {
      count: 0,
      maxDebts: 5,
      history: []
    }
  };
}
```

### 3.3 Validaciones de Integridad

| Validación | Descripción | Acción |
|---|---|---|
| `dailyWordCount` | Debe ser 10, 20 o 30 | Rechazar valor inválido |
| `wordsPerSession` | No puede exceder palabras disponibles | Seleccionar disponibles |
| `duplicateWord` | No repetir palabra en misma sesión | Seleccionar otra |
| `sessionComplete` | Todas las palabras deben ser revisadas | Marcar como incompleta |
| `maxDebts` | No exceder 5 deudas | Mantener en 5 |
| `nextReviewDate` | No puede ser en el pasado | Usar fecha actual |

---

## 4. Estructura de la Aplicación

### 4.1 Arquitectura de Módulos

```
src/
├── app.js                  # Orquestador principal, controlador de estados
├── components/
│   ├── welcome.js          # Formulario de nombre
│   ├── selector.js         # Selector de sesión
│   ├── practice.js         # Vista de práctica
│   └── summary.js          # Resumen de sesión
├── data/
│   └── words.js            # 300 palabras predefinidas por categoría
├── utils/
│   ├── storage.js          # Capa de persistencia (localStorage)
│   ├── scheduler.js        # Lógica de repeticiones y deudas
│   └── stats.js            # Cálculo de estadísticas
```

### 4.2 Flujo de Estados

```
WELCOME ──→ SELECT_SESSION ──→ PRACTICE ──→ SUMMARY
   ↑              │                │            │
   │              ▼                │            │
   │         (si hay deuda)       │            │
   │              │                │            │
   └──────────────┴────────────────┴────────────┘
```

| Estado | Descripción |
|---|---|
| `WELCOME` | Primera vez, usuario ingresa nombre |
| `SELECT_SESSION` | Elegir tamaño de sesión o pagar deudas |
| `PRACTICE` | Ciclo de aprendizaje de palabras |
| `SUMMARY` | Estadísticas de la sesión completada |

### 4.3 Módulos Principales

- **app.js**: Orquestador central. Gestiona transiciones de estado, inicializa componentes y coordina la comunicación entre módulos.
- **components/**: Cada archivo renderiza y maneja eventos de una pantalla específica.
- **data/words.js**: Base de datos estática de 300 palabras predefinidas.
- **utils/storage.js**: Capa de abstracción sobre `localStorage` con validación de schema.
- **utils/scheduler.js**: Implementa lógica de repetición espaciada y manejo de deudas.
- **utils/stats.js**: Cálculo de rachas, promedios y estadísticas acumuladas.

---

## 5. Lógica de Negocio

### 5.1 Sistema de Repetición Espaciada

#### Niveles de Repetición

| Nivel | Nombre | Intervalo | Condición |
|---|---|---|---|
| 1 | Fácil | 14 días | Respondida correctamente 2+ veces consecutivas |
| 2 | Intermedia | 2 sesiones (~2 días) | Respondida correctamente 1 vez |
| 3 | Difícil | Siguiente sesión | Fallada o vista por primera vez |

#### Flujo de Repetición

```
Palabra nueva → Nivel 3 (siguiente sesión)
         ↓
    ¿Correcta?
    ↓         ↓
   Sí        No
    ↓         ↓
  Nivel 2   Nivel 3
  (2 días)  (1 día)
    ↓
    ¿Correcta?
    ↓         ↓
   Sí        No
    ↓         ↓
  Nivel 1   Nivel 3
  (14 días) (1 día)
```

#### Función de Cálculo

```javascript
function calculateNextReview(currentLevel, wasCorrect) {
  const now = new Date();
  let nextLevel;
  let nextDate;

  if (wasCorrect) {
    if (currentLevel === 1) {
      nextLevel = 1;
      nextDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    } else if (currentLevel === 2) {
      nextLevel = 1;
      nextDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    } else {
      nextLevel = 2;
      nextDate = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    }
  } else {
    nextLevel = 3;
    nextDate = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000);
  }

  return { level: nextLevel, nextReview: nextDate.toISOString() };
}
```

### 5.2 Manejo de Deudas

#### Reglas

1. **Acumulación**: Si el usuario no practica un día, se suma 1 deuda
2. **Pago**: Cada sesión completada reduce 1 deuda
3. **Tope**: Máximo 5 deudas acumuladas (no se acumula más)

#### Pseudocódigo

```javascript
function checkDebts(userData, lastSessionDate) {
  const today = new Date();
  const lastDate = new Date(lastSessionDate);
  const daysDiff = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));

  if (daysDiff > 1) {
    const newDebts = Math.min(daysDiff - 1, userData.debts.maxDebts - userData.debts.count);
    userData.debts.count = Math.min(userData.debts.count + newDebts, userData.debts.maxDebts);
    userData.debts.history.push({
      date: today.toISOString(),
      amount: newDebts,
      reason: `No practicó por ${daysDiff} días`
    });
  }

  return userData;
}

function payDebt(userData) {
  if (userData.debts.count > 0) {
    userData.debts.count--;
    return true;
  }
  return false;
}
```

### 5.3 Selección de Palabras por Sesión

#### Flujo de selección

```
function obtenerPalabrasParaPractica(usuario, categoria):
    palabrasHoy = []

    // 1. Palabras con deuda (urgentes)
    for palabra in usuario.historial:
        if palabra.proximaRepeticion <= hoy:
            palabrasHoy.push(palabra)

    // 2. Palabras nuevas sin practicar (max 10)
    palabrasNuevas = palabras.filter(not in usuario.historial).slice(0, 10)
    palabrasHoy.extend(palabrasNuevas)

    // 3. Completar a 15 si hay espacio
    while palabrasHoy.length < 15:
        palabra = palabra.randomFrom(usuario.historial, not in palabrasHoy)
        if palabra exists:
            palabrasHoy.push(palabra)
        else:
            break

    return shuffle(palabrasHoy)
```

**Prioridad de selección:**
1. Palabras con deuda (próxima revisión vencida)
2. Palabras nuevas sin practicar (máx 10)
3. Palabras aleatorias del historial para completar

---

## 6. Especificación PWA

### 6.1 Manifest.json

```json
{
  "name": "English Reminder",
  "short_name": "EngReminder",
  "description": "Aprende palabras en inglés con práctica diaria",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#F3F4F6",
  "theme_color": "#3B82F6",
  "orientation": "portrait",
  "scope": "/",
  "lang": "es",
  "categories": ["education", "productivity"],
  "icons": [
    { "src": "/icons/icon-72x72.png",   "sizes": "72x72",   "type": "image/png", "purpose": "any maskable" },
    { "src": "/icons/icon-96x96.png",   "sizes": "96x96",   "type": "image/png", "purpose": "any maskable" },
    { "src": "/icons/icon-128x128.png", "sizes": "128x128", "type": "image/png", "purpose": "any maskable" },
    { "src": "/icons/icon-144x144.png", "sizes": "144x144", "type": "image/png", "purpose": "any maskable" },
    { "src": "/icons/icon-152x152.png", "sizes": "152x152", "type": "image/png", "purpose": "any maskable" },
    { "src": "/icons/icon-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable" },
    { "src": "/icons/icon-384x384.png", "sizes": "384x384", "type": "image/png", "purpose": "any maskable" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ]
}
```

### 6.2 Service Worker

#### Estrategia de Caché

| Tipo de Recurso | Estrategia |
|---|---|
| HTML, CSS, JS, iconos, fuentes | Cache First |
| Datos de palabras, progreso | Network First |
| Offline fallback | Página estática informativa |

#### Recursos a Cachear

```javascript
const CACHE_NAME = 'engreminder-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/css/styles.css',
  '/js/app.js',
  '/js/words.js',
  '/js/notifications.js',
  '/js/storage.js',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];
```

#### Eventos del Service Worker

```javascript
// INSTALL - Precache de assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// ACTIVATE - Limpiar caches viejos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// FETCH - Estrategia de cache
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request));
    return;
  }

  event.respondWith(cacheFirst(request));
});
```

### 6.3 Sistema de Notificaciones

#### Tipos de Notificación

| Tipo | Trigger | Ejemplo |
|---|---|---|
| Recordatorio diario | Scheduled (configurable, default 9:00 AM) | "¡Hora de practicar! 📚 Tienes 12 palabras pendientes" |
| Racha en peligro | Día sin práctica con racha activa | "¡No pierdas tu racha de 7 días! 💪" |
| Logro desbloqueado | Hitos alcanzados (50, 100 palabras) | "¡Has aprendido 50 palabras! Sigue así" |

#### Configuración de Notificaciones

```javascript
class NotificationManager {
  constructor() {
    this.permission = Notification.permission;
  }

  async requestPermission() {
    if (this.permission === 'granted') return true;
    if (this.permission === 'denied') {
      this.showSettingsPrompt();
      return false;
    }
    const result = await Notification.requestPermission();
    this.permission = result;
    return result === 'granted';
  }

  scheduleReminder(hour, minutes) {
    const now = new Date();
    const scheduled = new Date();
    scheduled.setHours(hour, minutes, 0, 0);
    if (scheduled <= now) {
      scheduled.setDate(scheduled.getDate() + 1);
    }
    const delay = scheduled - now;
    setTimeout(() => this.sendDailyReminder(), delay);
  }

  async sendDailyReminder() {
    const pendingWords = this.getPendingWordsCount();
    if (pendingWords > 0) {
      new Notification('English Reminder', {
        body: `¡Hora de practicar! 📚 Tienes ${pendingWords} palabras pendientes`,
        icon: '/icons/icon-192x192.png',
        tag: 'daily-reminder'
      });
    }
  }
}
```

### 6.4 Instalación

Manejo del evento `beforeinstallprompt` para mostrar botón de instalación:

```javascript
class InstallManager {
  constructor() {
    this.deferredPrompt = null;
    this.isInstalled = false;
    this.setupListeners();
  }

  setupListeners() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallButton();
    });

    window.addEventListener('appinstalled', () => {
      this.isInstalled = true;
      this.hideInstallButton();
      this.deferredPrompt = null;
    });

    if (window.matchMedia('(display-mode: standalone)').matches) {
      this.isInstalled = true;
    }
  }

  async install() {
    if (!this.deferredPrompt) return;
    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('App instalada exitosamente');
    }
    this.deferredPrompt = null;
  }
}
```

---

## 7. Base de Datos de Palabras

**300 palabras predefinidas en 15 categorías (20 por categoría)**

### 7.1 Saludos (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Hello | Hola | Hello, how are you? |
| Goodbye | Adiós | Goodbye, see you later |
| Good morning | Buenos días | Good morning, everyone |
| Good night | Buenas noches | Good night, sleep well |
| Hi | Hola | Hi, my name is... |
| Hey | Oye | Hey, what's up? |
| Welcome | Bienvenido | Welcome to the team |
| See you | Hasta luego | See you tomorrow |
| Take care | Cuídate | Take care of yourself |
| Thanks | Gracias | Thanks for your help |
| Please | Por favor | Please, sit down |
| Sorry | Lo siento | Sorry, I'm late |
| Excuse me | Disculpe | Excuse me, where is...? |
| Howdy | Hola (casual) | Howdy, partner! |
| Greetings | Saludos | Greetings, everyone |
| How are you? | ¿Cómo estás? | Hi! How are you? |
| Nice to meet you | Mucho gusto | Nice to meet you, I'm John |
| Have a good day | Que tengas buen día | Have a good day! |
| Cheers | Salud | Cheers to the new year |
| Peace | Paz | Peace out, everyone |

### 7.2 Familia (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Mother | Madre | My mother is a teacher |
| Father | Padre | My father works hard |
| Sister | Hermana | I have one sister |
| Brother | Hermano | My brother is older |
| Family | Familia | Family is important |
| Son | Hijo | Their son is five |
| Daughter | Hija | The daughter is smart |
| Grandmother | Abuela | My grandmother cooks well |
| Grandfather | Abuelo | My grandfather tells stories |
| Aunt | Tía | My aunt lives nearby |
| Uncle | Tío | My uncle is a doctor |
| Cousin | Primo | My cousin is visiting |
| Baby | Bebé | The baby is sleeping |
| Parent | Padre/Madre | Every parent worries |
| Child | Hijo/Niño | The child is playing |
| Husband | Esposo | Her husband is kind |
| Wife | Esposa | His wife is a nurse |
| Relationship | Relación | Family relationship |
| Ancestor | Ancestro | My ancestors came from... |
| Twin | Gemelo | She has a twin sister |

### 7.3 Comida (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Water | Agua | I drink water every day |
| Bread | Pan | The bread is fresh |
| Rice | Arroz | Rice is a staple food |
| Milk | Leche | I like milk with coffee |
| Egg | Huevo | I ate two eggs |
| Chicken | Pollo | Chicken for dinner |
| Fish | Pescado | Fish is healthy |
| Apple | Manzana | An apple a day |
| Banana | Plátano | The banana is yellow |
| Coffee | Café | I need coffee in the morning |
| Sugar | Azúcar | Less sugar is better |
| Salt | Sal | Pass me the salt |
| Cheese | Queso | I love cheese |
| Soup | Sopa | The soup is hot |
| Meat | Carne | I don't eat red meat |
| Vegetables | Verduras | Eat your vegetables |
| Fruit | Fruta | Fruit is sweet |
| Breakfast | Desayuno | What's for breakfast? |
| Lunch | Almuerzo | Lunch is at noon |
| Dinner | Cena | Dinner is ready |

### 7.4 Trabajo (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Office | Oficina | I work in an office |
| Meeting | Reunión | The meeting is at 3 |
| Email | Correo | Send me an email |
| Boss | Jefe | My boss is fair |
| Team | Equipo | We work as a team |
| Project | Proyecto | The project is due Friday |
| Deadline | Fecha límite | The deadline is tomorrow |
| Salary | Salario | When is payday? |
| Interview | Entrevista | My interview went well |
| Resume | Currículum | Update your resume |
| Computer | Computadora | The computer is slow |
| Phone | Teléfono | Answer the phone |
| Schedule | Horario | Check the schedule |
| Task | Tarea | Complete this task |
| Report | Reporte | The report is ready |
| Client | Cliente | The client called |
| Salary | Sueldo | Good salary |
| Work | Trabajo | Hard work pays off |
| Job | Empleo | I need a job |
| Career | Carrera | Choose your career wisely |

### 7.5 Tiempo (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Today | Hoy | Today is Monday |
| Tomorrow | Mañana | See you tomorrow |
| Yesterday | Ayer | Yesterday was fun |
| Morning | Mañana | Good morning |
| Afternoon | Tarde | In the afternoon |
| Night | Noche | Good night |
| Week | Semana | This week is busy |
| Month | Mes | Next month I'll travel |
| Year | Año | This year is special |
| Hour | Hora | One more hour to go |
| Minute | Minuto | Wait a minute |
| Second | Segundo | Just a second |
| Time | Tiempo | Time flies fast |
| Now | Ahora | I'm busy now |
| Later | Después | Let's talk later |
| Early | Temprano | I wake up early |
| Late | Tarde | Don't be late |
| Always | Siempre | I always exercise |
| Never | Nunca | I never eat junk food |
| Sometimes | A veces | Sometimes I walk |

### 7.6 Casa (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| House | Casa | I love my house |
| Room | Habitación | The room is big |
| Kitchen | Cocina | I cook in the kitchen |
| Bedroom | Dormitorio | My bedroom is cozy |
| Bathroom | Baño | The bathroom is clean |
| Living room | Sala | We watch TV in the living room |
| Garden | Jardín | The garden has flowers |
| Door | Puerta | Close the door, please |
| Window | Ventana | Open the window |
| Table | Mesa | Set the table for dinner |
| Chair | Silla | Please take a seat |
| Bed | Cama | I make my bed every morning |
| Sofa | Sofá | The sofa is comfortable |
| Lamp | Lámpara | Turn on the lamp |
| Floor | Piso | The floor needs cleaning |
| Wall | Pared | The wall is white |
| Roof | Techo | The roof is damaged |
| Garage | Garaje | Park the car in the garage |
| Key | Llave | Where are my keys? |
| Fence | Cerca | The fence is tall |

### 7.7 Cuerpo (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Head | Cabeza | My head hurts |
| Eyes | Ojos | She has beautiful eyes |
| Ears | Orejas | I can't hear with my ears |
| Nose | Nariz | My nose is running |
| Mouth | Boca | Open your mouth |
| Teeth | Dientes | Brush your teeth twice |
| Hand | Mano | Give me your hand |
| Arm | Brazo | I hurt my arm |
| Leg | Pierna | My leg is sore |
| Foot | Pie | My foot is tired |
| Heart | Corazón | My heart is beating fast |
| Stomach | Estómago | My stomach hurts |
| Back | Espalda | I have back pain |
| Finger | Dedo | I cut my finger |
| Knee | Rodilla | I fell on my knee |
| Shoulder | Hombro | I carry the bag on my shoulder |
| Hair | Cabello | She has long hair |
| Skin | Piel | Protect your skin from sun |
| Bone | Hueso | The bone is strong |
| Muscle | Músculo | I pulled a muscle |

### 7.8 Ropa (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Shirt | Camisa | I wear a white shirt |
| Pants | Pantalones | These pants are new |
| Shoes | Zapatos | I need new shoes |
| Dress | Vestido | She wears a red dress |
| Jacket | Chaqueta | Put on your jacket |
| Socks | Calcetines | I lost my socks |
| Hat | Sombrero | The hat protects from sun |
| Boots | Botas | I wear boots in winter |
| Scarf | Bufanda | The scarf is warm |
| Gloves | Guantes | Wear your gloves |
| Jeans | Vaqueros | These jeans are comfortable |
| Skirt | Falda | She wears a blue skirt |
| Sweater | Suéter | It's cold, wear a sweater |
| Coat | Abrigo | The coat is heavy |
| Uniform | Uniforme | We wear uniforms to school |
| Tie | Corbata | He wears a tie to work |
| Belt | Cinturón | My belt is too tight |
| Pajamas | Pijama | I wear pajamas to sleep |
| Sandals | Sandalias | I wear sandals in summer |
| Backpack | Mochila | My backpack is full |

### 7.9 Transporte (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Car | Carro | I drive my car to work |
| Bus | Autobús | The bus arrives at 8 |
| Train | Tren | The train is fast |
| Airplane | Avión | The airplane flies high |
| Bicycle | Bicicleta | I ride my bicycle |
| Motorcycle | Motocicleta | The motorcycle is loud |
| Truck | Camión | The truck carries goods |
| Taxi | Taxi | I need a taxi |
| Boat | Barco | The boat sails on water |
| Subway | Metro | I take the subway |
| Walk | Caminar | I walk to school |
| Drive | Conducir | I drive every day |
| Traffic | Tráfico | The traffic is heavy |
| Road | Carretera | The road is long |
| Highway | Autopista | Take the highway |
| Parking | Estacionamiento | Where is the parking? |
| Gas station | Gasolinera | I need gas |
| Ticket | Boleto | Buy a ticket |
| Passenger | Pasajero | The passenger is waiting |
| Driver | Conductor | The driver is careful |

### 7.10 Naturaleza (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Tree | Árbol | The tree is tall |
| Flower | Flor | The flower is beautiful |
| Sun | Sol | The sun is bright |
| Moon | Luna | The moon is full |
| Star | Estrella | I see stars at night |
| River | Río | The river flows fast |
| Mountain | Montaña | The mountain is high |
| Ocean | Océano | The ocean is deep |
| Beach | Playa | I love the beach |
| Forest | Bosque | The forest is green |
| Rain | Lluvia | I don't like rain |
| Wind | Viento | The wind is strong |
| Snow | Nieve | The snow is white |
| Cloud | Nube | The cloud is fluffy |
| Earth | Tierra | Protect the earth |
| Animal | Animal | The animal is friendly |
| Bird | Pájaro | The bird is singing |
| Fish | Pez | I have a pet fish |
| Insect | Insecto | An insect is on the wall |
| Water | Agua | Water is life |

### 7.11 Salud (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Doctor | Doctor | I need to see a doctor |
| Medicine | Medicina | Take your medicine |
| Hospital | Hospital | She works at the hospital |
| Pain | Dolor | I feel pain in my chest |
| Fever | Fiebre | I have a fever |
| Cold | Resfriado | I caught a cold |
| Cough | Tos | I have a bad cough |
| Headache | Dolor de cabeza | I have a headache |
| Allergy | Alergia | I'm allergic to dust |
| Bandage | Venda | Put a bandage on the wound |
| Surgery | Cirugía | She needs surgery |
| Therapy | Terapia | Therapy helps recovery |
| Exercise | Ejercicio | Exercise is important |
| Rest | Descanso | I need some rest |
| Diet | Dieta | I'm on a healthy diet |
| Vitamin | Vitamina | Take your vitamins |
| Blood | Sangre | Blood tests are routine |
| Bone | Hueso | He broke his bone |
| Healthy | Saludable | Eating fruits is healthy |
| Sick | Enfermo | I feel sick today |

### 7.12 Emociones (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Happy | Feliz | I'm happy today |
| Sad | Triste | She feels sad |
| Angry | Enojado | Don't be angry |
| Scared | Asustado | The child is scared |
| Excited | Emocionado | I'm excited about the trip |
| Tired | Cansado | I'm so tired |
| Worried | Preocupado | I'm worried about the test |
| Surprised | Sorprendido | I'm surprised |
| Calm | Tranquilo | Stay calm |
| Nervous | Nervioso | I'm nervous |
| Proud | Orgulloso | I'm proud of you |
| Lonely | Solitario | I feel lonely |
| Grateful | Agradecido | I'm grateful for your help |
| Bored | Aburrido | I'm bored |
| Confused | Confundido | I'm confused |
| Jealous | Celoso | Don't be jealous |
| Hopeful | Esperanzado | I'm hopeful |
| Relieved | Aliviado | I'm relieved |
| Anxious | Ansioso | I feel anxious |
| Brave | Valiente | Be brave |

### 7.13 Tecnología (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Computer | Computadora | The computer is fast |
| Phone | Teléfono | My phone is new |
| Internet | Internet | The internet is slow |
| Website | Sitio web | I visit the website |
| Password | Contraseña | Never share your password |
| Email | Correo electrónico | Check your email |
| Software | Software | This software is useful |
| Hardware | Hardware | I need new hardware |
| Keyboard | Teclado | I type on the keyboard |
| Mouse | Ratón | Click with the mouse |
| Screen | Pantalla | The screen is big |
| Battery | Batería | My battery is low |
| Charger | Cargador | I forgot my charger |
| Download | Descargar | Download the app |
| Upload | Subir | Upload the file |
| Wifi | Wifi | The wifi is working |
| Camera | Cámara | I take photos with the camera |
| Video | Video | I watch videos online |
| App | Aplicación | This app is useful |
| Data | Datos | Save your data |

### 7.14 Compras (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| Shop | Tienda | I go to the shop |
| Buy | Comprar | I want to buy shoes |
| Sell | Vender | They sell vegetables |
| Price | Precio | What's the price? |
| Cheap | Barato | This shirt is cheap |
| Expensive | Caro | The car is expensive |
| Money | Dinero | I don't have money |
| Cash | Efectivo | I pay with cash |
| Credit card | Tarjeta de crédito | Do you accept credit card? |
| Change | Cambio | Can you give me change? |
| Receipt | Recibo | I need a receipt |
| Discount | Descuento | Is there a discount? |
| Sale | Venta | Everything is on sale |
| Market | Mercado | I go to the market |
| Store | Tienda | The store is closed |
| Cart | Carrito | Put it in the cart |
| Bag | Bolsa | I need a bag |
| Bottle | Botella | A bottle of water |
| Product | Producto | This product is new |
| Brand | Marca | I prefer this brand |

### 7.15 Educación (20)

| Inglés | Español | Ejemplo |
|---|---|---|
| School | Escuela | I go to school |
| Teacher | Maestro | The teacher is kind |
| Student | Estudiante | I am a student |
| Class | Clase | The class is fun |
| Book | Libro | I read a book |
| Notebook | Cuaderno | Write in your notebook |
| Homework | Tarea | I finish my homework |
| Test | Examen | The test is tomorrow |
| Grade | Calificación | I got a good grade |
| Lesson | Lección | Today's lesson is important |
| Question | Pregunta | I have a question |
| Answer | Respuesta | The answer is correct |
| Study | Estudiar | I study every day |
| Learn | Aprender | I learn new words |
| Write | Escribir | Write your name |
| Read | Leer | I love to read |
| Math | Matemáticas | I like math |
| Science | Ciencia | Science is interesting |
| History | Historia | History is fun |
| Art | Arte | I draw in art class |

---

## 8. Diseño Visual

### 8.1 Paleta de Colores

| Rol | Nombre | Hex | Uso |
|---|---|---|---|
| Primary | Blue Modern | `#3B82F6` | Botones, enlaces, estados activos |
| Success | Green | `#10B981` | Dificultad fácil, racha, check |
| Warning | Orange | `#F59E0B` | Dificultad media, alertas |
| Danger | Red | `#EF4444` | Dificultad difícil, errores |
| Background | Light Gray | `#F3F4F6` | Fondo de página |
| Text | Dark Gray | `#1F2937` | Texto primario |

### 8.2 Tipografía

| Elemento | Fuente | Peso | Tamaño | Line Height |
|---|---|---|---|---|
| Headings | Inter | Bold | 24-32px | 1.2 |
| Word (English) | Inter | Black | 48-64px | 1.1 |
| Body | Inter | Regular | 16-18px | 1.5 |
| Examples | Inter | Italic | 14px | 1.4 |
| Buttons | Inter | SemiBold | 16-18px | 1.0 |

### 8.3 Componentes UI

#### Cards
- Background: `#FFFFFF`
- Border-radius: 12px
- Shadow: `0 2px 8px rgba(0,0,0,0.08)`
- Padding: 16-20px

#### Buttons
- Large: 56px height, full width
- Medium: 44px height
- Border-radius: 12px
- Font: Inter SemiBold 16px
- Min touch target: 44x44px

#### Progress Bar
- Height: 8px
- Background: `#E5E7EB`
- Fill: `#3B82F6`
- Border-radius: 4px

#### Difficulty Badges

| Badge | BG Color | Text Color | Stars |
|---|---|---|---|
| Easy | `#D1FAE5` | `#065F46` | ⭐ |
| Medium | `#FEF3C7` | `#92400E` | ⭐⭐ |
| Hard | `#FEE2E2` | `#991B1B` | ⭐⭐⭐ |

### 8.4 Animaciones

| Animación | Trigger | Duración | Easing |
|---|---|---|---|
| Flip card | Reveal meaning | 0.4s | ease-out |
| Slide transition | Next word | 0.3s | ease-in-out |
| Pulse | Button hover/tap | 0.2s | ease |
| Confetti | Session complete | 2.0s | linear |
| Progress bar fill | Word completed | 0.5s | ease-out |
| Fade in | Screen load | 0.3s | ease-in |

### 8.5 Diseño Responsivo

#### Breakpoints

| Label | Width | Columns |
|---|---|---|
| Mobile | 375px+ | 1 |
| Tablet | 768px+ | 2 |
| Desktop | 1024px+ | 2-4 |

#### Reglas
- Enfoque mobile-first
- Mínimo touch target: 44x44px
- Padding horizontal: 16-24px
- Max content width en desktop: 480px (estilo phone-like)
- Cards apiladas verticalmente en mobile, grid en pantallas mayores

---

## 9. Requisitos Técnicos

| Requisito | Detalle |
|---|---|
| Lenguaje | Vanilla JavaScript (sin frameworks) |
| HTML | Semántico (header, main, section, etc.) |
| CSS | Moderno (Flexbox, Grid, variables CSS) |
| Deploy | GitHub Pages (rama `main`) |
| Persistencia | `localStorage` como única fuente de datos |
| Offline | Service Worker con Cache First para assets estáticos |
| Notificaciones | Web Notifications API |
| Instalación | `beforeinstallprompt` para banner de instalación |
| Compatibilidad | Chrome 60+, Firefox 60+, Safari 12+, Edge 79+ |
| Responsive | Mobile-first, breakpoints 375/768/1024px |
