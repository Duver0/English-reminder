# 🇬🇧 English Reminder

Progressive Web App para aprender vocabulario en inglés mediante práctica diaria con repetición espaciada.

## ✨ Características

- **300 palabras predefinidas** en 15 categorías
- **Sesiones flexibles**: 10, 20 o 30 palabras por día
- **Repetición espaciada**: palabras difíciles se repiten más seguido
- **Sistema de deudas**: si no practicas un día, se acumula
- **Notificaciones**: recordatorios diarios de práctica
- **Funciona offline**: PWA con Service Worker
- **Progreso guardado**: todo en localStorage (sin servidor)
- **Instalable**: se puede instalar como app en el celular

## 🚀 Cómo ejecutar

```bash
cd src
python3 -m http.server 8000
```

Luego abre [http://localhost:8000](http://localhost:8000)

## 📁 Estructura del proyecto

```
├── src/
│   ├── index.html              # SPA con 4 pantallas
│   ├── css/
│   │   └── styles.css          # Diseño mobile-first
│   ├── js/
│   │   ├── app.js              # Orquestador principal
│   │   ├── components/
│   │   │   ├── welcome.js      # Ingreso de nombre
│   │   │   ├── selector.js     # Selección de sesión
│   │   │   ├── practice.js     # Flashcards y dificultad
│   │   │   └── summary.js      # Resumen de sesión
│   │   ├── data/
│   │   │   └── words.js        # 300 palabras base
│   │   └── utils/
│   │       ├── storage.js      # Capa de persistencia
│   │       └── notifications.js # Notificaciones PWA
│   ├── icons/
│   │   └── icon.svg            # Icono de la app
│   ├── manifest.json           # Configuración PWA
│   ├── sw.js                   # Service Worker
│   └── offline.html            # Fallback offline
├── specs/                      # Especificaciones
│   ├── data-architecture-spec.md
│   ├── ui-ux-spec.md
│   ├── pwa-spec.md
│   └── frontend-spec.md
├── SPEC.md                     # Spec maestro consolidado
├── AGENTS.md                   # Documentación de agentes
├── opencode.json               # Configuración de opencode
└── README.md
```

## 🎮 Flujo de usuario

1. **Bienvenida**: ingresas tu nombre (primera vez)
2. **Selección**: eliges cuántas palabras (10/20/30)
3. **Práctica**: ves una palabra en inglés → revelas significado → marcas dificultad
4. **Resumen**: ves estadísticas de tu sesión

### Sistema de dificultad

| Dificultad | Repetición | Significado |
|---|---|---|
| ⭐ Fácil | En 14 días | Ya la dominas |
| ⭐⭐ Intermedia | En 2 sesiones | Necesitas repasar |
| ⭐⭐⭐ Difícil | Siguiente sesión | Aún no la aprendes |

### Sistema de deudas

- Si no practicas un día → se acumula 1 deuda
- Máximo 5 deudas acumuladas
- Puedes pagar múltiples sesiones en un solo día

## 🏗️ Agentes del proyecto

Este proyecto usa un sistema de agentes para su desarrollo:

| Agente | Rol |
|---|---|
| **Orchestrator** | Coordina y delega tareas (no edita código) |
| **UI Designer** | Diseño de interfaz y experiencia de usuario |
| **Frontend Developer** | Lógica de la aplicación |
| **Data Manager** | Persistencia con localStorage |
| **Data Architect** | Estructura JSON y validaciones |
| **PWA Developer** | Service Worker y notificaciones |

## 🛠️ Tecnologías

- **HTML5** semántico
- **CSS3** (Flexbox, Grid, variables CSS)
- **JavaScript** vanilla (sin frameworks)
- **localStorage** para persistencia
- **Service Worker** para offline
- **Web Notifications API** para notificaciones

## 📱 Compatibilidad

- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

## 📄 Licencia

MIT
