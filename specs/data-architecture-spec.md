# Especificaciones de Arquitectura de Datos - English Reminder

> Documento original. El guardado de datos, las cuentas y la repetición espaciada actuales están en el [README](../README.md).

## 1. Schema de localStorage (Actualizado)

### Estructura Principal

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
      "timesSeen": 5,
      "lastSeenSession": "2026-08-21T18:30:00.000Z",
      "status": "known"
    }
  ],
  "stats": {
    "totalWordsLearned": 0,
    "totalSessions": 0,
    "lastSessionDate": null
  },
  "settings": {
    "dailyWordCount": 10,
    "notificationsEnabled": true,
    "notificationTime": "09:00",
    "language": "es"
  }
}
```

### Detalles del Schema

- **words array**: Solo contiene `{id, english, spanish, timesSeen, lastSeenSession, status}`
  - `id`: Identificador único de la palabra
  - `english`: Palabra en inglés
  - `spanish`: Traducción al español
  - `timesSeen`: Contador de exposiciones (incrementado cada sesión)
  - `lastSeenSession`: Fecha de la última sesión en que apareció la palabra
  - `status`: Estado actual - "new", "review" o "known"
- **status values**: "new" | "review" | "known"
- **totalWordsLearned**: `data.words.length` (conteo simple de todas las palabras en el banco)
- **Campos eliminados**: difficulty, repetitionLevel, nextReview, correctAnswers

---

## 2. Funciones de Utilidad (Simplificadas)

### generateId(prefix = '')

```javascript
function generateId(prefix = '') {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  return prefix ? `${prefix}_${timestamp}_${random}` : `${timestamp}_${random}`;
}
```

### updateWordStatus(wordId, localStorageData)

Incrementa `timesSeen` en 1 y actualiza el `status` de la palabra según umbral simple:
- Si `timesSeen >= 3`, status = "known"
- Si `timesSeen < 3` y status era "new", mantener o mover a "review"
- Actualiza `lastSeenSession` con la fecha actual

---

## 3. Lógica de Palabras por Sesión

Three scenarios for word selection:

### 1. Desde cero (new words)
- Palabras con status "new" que nunca han sido vistas en una sesión
- Se marcan como "review" después de la primera exposición
- `timesSeen` incrementa de 0 a 1

### 2. Sesión de repetición (review words)
- Palabras con status "review" que ya han sido vistas anteriormente
- Se mantienen en "review" o pasan a "known" si timesSeen >= 3
- El usuario las vuelve a ver para reforzar exposición

### 3. Múltiples sesiones
- La misma palabra puede aparecer en múltiples sesiones consecutivas
- Cada aparición incrementa `timesSeen` en 1
- El status progresa naturalmente: "new" → "review" → "known" basándose en el contador

No hay scoring, solo tracking de exposición.

---

## 4. Flujo de Actualización Después de Sesión

Después de cada sesión de práctica:

1. Para cada palabra vista en la sesión:
   - Incrementar `word.timesSeen` en 1
   - Actualizar `word.lastSeenSession` a la fecha/hora actual
   - Aplicar umbral simple:
     - `timesSeen >= 3` → `status = "known"`
     - `timesSeen < 3` → mantener o mover a "review" si era "new"

2. Ejemplo de progreso:
   - Nueva palabra vista 1ª vez: `timesSeen=1`, status="review" (o "new" dependiendo de implementación)
   - Segunda sesión: `timesSeen=2`, status="review"
   - Tercera sesión: `timesSeen=3`, status="known" → palabra considerada aprendida

3. `totalWordsLearned` = número total de palabras en `data.words` (independientemente de su status)

---

## 5. Validaciones

### No duplicate IDs in session
- Verificar que no haya palabras con el mismo `id` en la misma sesión de estudio
- Si se detecta duplicado, seleccionar palabra alternativa del bank

### Available words check
- Validar que las palabras seleccionadas para la sesión existan en `data.words`
- Contar palabras "new" vs "review" disponibles
- Si no hay suficientes palabras disponibles, ajustar `selectedCount` automáticamente

### Validación de disponibilidad de palabras

```javascript
function validateWordsForSession(wordIds, localStorageData) {
  const errors = [];
  const availableIds = localStorageData.words.map(w => w.id);
  
  // Verificar duplicados
  const uniqueIds = new Set(wordIds);
  if (uniqueIds.size !== wordIds.length) {
    errors.push('Duplicate word IDs in session');
  }
  
  // Verificar que todas existan
  for (const id of wordIds) {
    if (!availableIds.includes(id)) {
      errors.push(`Word not available: ${id}`);
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}
```