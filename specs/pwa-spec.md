# Especificaciones PWA - English Reminder

## Contexto
- PWA para aprender palabras en inglés
- Necesita notificaciones para recordar práctica
- Debe funcionar offline básico
- Instalable en dispositivos móviles

---

## 1. Manifest.json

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
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ],
  "screenshots": [
    {
      "src": "/screenshots/desktop.png",
      "sizes": "1280x720",
      "type": "image/png",
      "form_factor": "wide"
    },
    {
      "src": "/screenshots/mobile.png",
      "sizes": "750x1334",
      "type": "image/png",
      "form_factor": "narrow"
    }
  ]
}
```

---

## 2. Service Worker

### Estrategia de caché
- **Cache First**: HTML, CSS, JS, iconos, fuentes
- **Network First**: Datos de palabras, progreso del usuario
- **Offline fallback**: Página básica con mensaje informativo

### Recursos a cachear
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

### Offline fallback
```html
<!-- offline.html -->
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sin conexión - English Reminder</title>
  <style>
    body {
      font-family: system-ui, sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
      background-color: #F3F4F6;
      color: #374151;
      text-align: center;
      padding: 20px;
    }
    .container { max-width: 400px; }
    .icon { font-size: 64px; margin-bottom: 16px; }
    h1 { font-size: 24px; margin-bottom: 8px; }
    p { color: #6B7280; line-height: 1.5; }
    .retry-btn {
      margin-top: 24px;
      padding: 12px 24px;
      background-color: #3B82F6;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="icon">Conexión</div>
    <h1>Sin conexión a internet</h1>
    <p>No puedes acceder a nuevas palabras ahora, pero tu progreso guardado está seguro.</p>
    <button class="retry-btn" onclick="location.reload()">Reintentar</button>
  </div>
</body>
</html>
```

---

## 3. Sistema de Notificaciones

### Tipos de notificación

#### 1. Recordatorio diario de práctica
```javascript
{
  title: 'English Reminder',
  body: '¡Hora de practicar! Material de estudio Tienes 12 palabras pendientes',
  icon: '/icons/icon-192x192.png',
  badge: '/icons/badge-72x72.png',
  tag: 'daily-reminder',
  data: { type: 'daily-reminder' },
  actions: [
    { action: 'practice', title: 'Practicar ahora' },
    { action: 'snooze', title: 'Recordar en 1 hora' }
  ]
}
```

#### 2. Racha en peligro
```javascript
{
  title: 'English Reminder',
  body: '¡No pierdas tu racha de 7 días! Fortaleza Practica ahora',
  icon: '/icons/icon-192x192.png',
  badge: '/icons/badge-72x72.png',
  tag: 'streak-warning',
  data: { type: 'streak-warning' },
  actions: [
    { action: 'practice', title: 'Practicar ahora' }
  ]
}
```

#### 3. Logro desbloqueado
```javascript
{
  title: '¡Logro desbloqueado! ¡Éxito!',
  body: '¡Has aprendido 50 palabras! Sigue así',
  icon: '/icons/icon-192x192.png',
  badge: '/icons/badge-72x72.png',
  tag: 'achievement',
  data: { type: 'achievement' }
}
```

### Configuración de notificaciones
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

  showSettingsPrompt() {
    // Mostrar UI explicando cómo habilitar en configuración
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
        body: `¡Hora de practicar! Material de estudio Tienes ${pendingWords} palabras pendientes`,
        icon: '/icons/icon-192x192.png',
        tag: 'daily-reminder'
      });
    }
  }

  getPendingWordsCount() {
    // Obtener del localStorage o IndexedDB
    return parseInt(localStorage.getItem('pendingWords') || '0');
  }
}
```

---

## 4. Eventos del Service Worker

```javascript
// sw.js

const CACHE_NAME = 'engreminder-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/css/styles.css',
  '/js/app.js',
  '/js/words.js',
  '/js/notifications.js',
  '/js/storage.js'
];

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

  // Network First para datos de API
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Cache First para assets estáticos
  event.respondWith(cacheFirst(request));
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    return caches.match('/offline.html');
  }
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    return cached || new Response('{"error": "offline"}', {
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
```

---

## 5. Instalación

### Manejar beforeinstallprompt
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

    // Detectar si ya está instalada
    if (window.matchMedia('(display-mode: standalone)').matches) {
      this.isInstalled = true;
    }
  }

  showInstallButton() {
    const btn = document.getElementById('install-btn');
    if (btn) btn.style.display = 'block';
  }

  hideInstallButton() {
    const btn = document.getElementById('install-btn');
    if (btn) btn.style.display = 'none';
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

### HTML del botón de instalación
```html
<button id="install-btn" class="install-button" style="display: none;">
  <span class="install-icon">Aplicación</span>
  Instalar app
</button>
```

### CSS del botón
```css
.install-button {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 12px 24px;
  background-color: #3B82F6;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  z-index: 1000;
}

.install-button:hover {
  background-color: #2563EB;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.5);
}

.install-icon {
  font-size: 20px;
}
```

---

## 6. Permisos

### Solicitar permiso después de primera sesión
```javascript
class PermissionManager {
  constructor() {
    this.PERMISSION_KEY = 'notification-permission-requested';
    this.HAS_PRACTICED_KEY = 'has-practiced-once';
  }

  shouldRequestPermission() {
    const alreadyRequested = localStorage.getItem(this.PERMISSION_KEY);
    const hasPracticed = localStorage.getItem(this.HAS_PRACTICED_KEY);

    return !alreadyRequested && hasPracticed === 'true';
  }

  showPermissionModal() {
    const modal = document.createElement('div');
    modal.className = 'permission-modal';
    modal.innerHTML = `
      <div class="permission-content">
        <div class="permission-icon">Notificaciones</div>
        <h2>¿Quieres recordatorios?</h2>
        <p>Te enviaremos un recordatorio diario para que no pierdas tu racha de aprendizaje.</p>
        <div class="permission-benefits">
          <div class="benefit">Material de estudio: Recordatorio de práctica diaria</div>
          <div class="benefit">Racha: Alerta si tu racha está en peligro</div>
          <div class="benefit">Logro: Notificación de logros alcanzados</div>
        </div>
        <div class="permission-actions">
          <button class="btn-accept" onclick="permissionManager.acceptPermission()">
            Activar notificaciones
          </button>
          <button class="btn-later" onclick="permissionManager.dismissPermission()">
            Ahora no
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  async acceptPermission() {
    const granted = await notificationManager.requestPermission();
    localStorage.setItem(this.PERMISSION_KEY, 'true');

    if (granted) {
      notificationManager.scheduleReminder(9, 0); // 9:00 AM por defecto
    }

    this.closeModal();
  }

  dismissPermission() {
    localStorage.setItem(this.PERMISSION_KEY, 'true');
    this.closeModal();
  }

  closeModal() {
    const modal = document.querySelector('.permission-modal');
    if (modal) modal.remove();
  }

  markAsPracticed() {
    localStorage.setItem(this.HAS_PRACTICED_KEY, 'true');
  }
}
```

### CSS del modal de permisos
```css
.permission-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  padding: 20px;
}

.permission-content {
  background: white;
  border-radius: 16px;
  padding: 32px;
  max-width: 380px;
  width: 100%;
  text-align: center;
}

.permission-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.permission-content h2 {
  margin: 0 0 12px;
  font-size: 24px;
  color: #111827;
}

.permission-content p {
  margin: 0 0 20px;
  color: #6B7280;
  line-height: 1.5;
}

.permission-benefits {
  text-align: left;
  margin-bottom: 24px;
}

.benefit {
  padding: 8px 0;
  color: #374151;
  font-size: 14px;
}

.permission-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.btn-accept {
  padding: 14px 24px;
  background-color: #3B82F6;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}

.btn-later {
  padding: 12px 24px;
  background-color: transparent;
  color: #6B7280;
  border: none;
  font-size: 14px;
  cursor: pointer;
}
```
