# Agentes del Proyecto English Reminder

## Estructura de Agentes

### Orchestrator (Agente Principal)
- **Rol**: Coordinador y delegador
- **Acceso**: Solo lectura
- **Función**: Recibe tareas del usuario y las delega a los subagentes adecuados (incluyendo data-architect)

### Subagentes

#### 1. UI Designer
- **Especialidad**: Diseño de interfaz de usuario
- **Crea**: HTML, CSS, diseño visual, animaciones
- **Enfoque**: Intuitivo para jóvenes y adultos

#### 2. PWA Developer  
- **Especialidad**: Progressive Web App
- **Crea**: Service Worker, manifest.json, sistema de notificaciones
- **Enfoque**: Instalación y funcionamiento offline

#### 3. Frontend Developer
- **Especialidad**: Lógica de aplicación
- **Crea**: JavaScript, componentes, funcionalidad
- **Enfoque**: Flujo de aprendizaje de palabras

#### 4. Data Manager
- **Especialidad**: Persistencia de datos
- **Crea**: Módulo de localStorage, validaciones
- **Enfoque**: Guardado seguro del progreso

#### 5. Data Architect
- **Especialidad**: Arquitectura de datos y esquemas JSON
- **Crea**: Estructura de localStorage, validaciones, migraciones
- **Enfoque**: Optimización del uso de localStorage

#### 6. Mobile Responsive
- **Especialidad**: Diseño responsive y mobile-first
- **Crea**: CSS adaptativo, breakpoints, optimización táctil
- **Enfoque**: Experiencia óptima en todos los dispositivos

## Flujo de Trabajo

```
Usuario → Orchestrator → Subagente(s) → Resultado
```

1. El usuario describe la tarea
2. El orchestrator analiza qué agentes necesitan
3. Delega con instrucciones claras
4. Los subagentes ejecutan
5. El orchestrator verifica y reporta
