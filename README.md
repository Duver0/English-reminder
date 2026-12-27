# 🇬🇧 English Reminder

Progressive Web App para aprender vocabulario en inglés mediante práctica diaria con repetición espaciada.

## Características

- **413 palabras** en 15 temas, más palabras gramaticales comunes
- **Sesiones flexibles**: 10, 20 o 30 palabras, con la mezcla de nuevas y repaso que elijas
- **Repetición espaciada**: las palabras difíciles vuelven más seguido
- **Sistema de deudas**: si no practicas un día, se acumula
- **Cuenta opcional**: tu progreso te sigue en cualquier equipo
- **Funciona offline**: lo que practiques sin conexión se guarda en tu cuenta cuando vuelva
- **Recordatorios**: mientras la app está abierta
- **Instalable**: se puede instalar como app en el celular

## Cómo ejecutar

```bash
python3 -m http.server 8000
```

Luego abre [http://localhost:8000](http://localhost:8000)

Pruebas de las reglas de estudio (Node 20 o superior, sin instalar nada):

```bash
node --test
```

## Estructura del proyecto

```
├── index.html                  # Todas las pantallas
├── css/styles.css
├── js/
│   ├── app.js                  # Navegación entre pantallas
│   ├── config.js               # Dirección y clave pública de Supabase
│   ├── components/             # Una pieza por pantalla
│   ├── data/words.js           # Banco de palabras
│   ├── utils/
│   │   ├── learning.js         # Repetición espaciada, racha, deudas y unión de datos
│   │   ├── storage.js          # Copia local (localStorage)
│   │   ├── sync.js             # Cuenta y copia en Supabase
│   │   └── notifications.js
│   └── vendor/supabase.js      # supabase-js 2.121.0
├── supabase/migrations/        # Estructura de la base de datos
├── tests/
├── sw.js                       # Service Worker
└── specs/, SPEC.md             # Especificaciones originales
```

## Flujo de usuario

1. **Bienvenida**: creas una cuenta, entras a la tuya o practicas sin cuenta
2. **Inicio**: eliges cuántas palabras y cuántas nuevas
3. **Práctica**: ves una palabra en inglés → revelas el significado → marcas la dificultad
4. **Resumen**: ves las estadísticas de tu sesión

### Sistema de dificultad

| Dificultad | Repetición | Significado |
|---|---|---|
| Fácil | En 14 días | Ya la dominas |
| Intermedia | En 2 sesiones | Necesitas repasar |
| Difícil | Siguiente sesión | Aún no la aprendes |

### Sistema de deudas

- Cada día sin practicar suma 1 deuda, con un máximo de 5
- Cada sesión completada descuenta 1; puedes hacer varias en un día

## Cuentas y progreso

La app siempre guarda primero en el equipo y luego une esa copia con la de la cuenta.
Cada cuenta tiene una fila en la tabla `user_progress`, y las políticas de la base de
datos solo permiten leer y cambiar la propia.

Para que funcionen los enlaces de los correos (confirmar cuenta, recuperar contraseña),
en Supabase, en **Authentication → URL Configuration**, la **Site URL** y las
**Redirect URLs** deben tener la dirección donde está publicada la app.

## Agentes del proyecto

Este proyecto usa un sistema de agentes para su desarrollo:

| Agente | Rol |
|---|---|
| **Orchestrator** | Coordina y delega tareas (no edita código) |
| **UI Designer** | Diseño de interfaz y experiencia de usuario |
| **Frontend Developer** | Lógica de la aplicación |
| **Data Manager** | Persistencia con localStorage |
| **Data Architect** | Estructura JSON y validaciones |
| **PWA Developer** | Service Worker y notificaciones |

## Tecnologías

- **HTML5** semántico
- **CSS3** (Flexbox, Grid, variables CSS)
- **JavaScript** vanilla (sin frameworks)
- **localStorage** para la copia local
- **Supabase** para cuentas y progreso
- **Service Worker** para offline
- **Web Notifications API** para notificaciones

## Compatibilidad

- Chrome y Edge 108+
- Firefox 101+
- Safari 16+

## Licencia

MIT
