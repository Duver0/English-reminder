# Especificaciones de Estructura de Datos - English Reminder

## 1. Schema de localStorage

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

## 2. Funciones de Utilidad

### generateId()

```javascript
function generateId(prefix = '') {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  return prefix ? `${prefix}_${timestamp}_${random}` : `${timestamp}_${random}`;
}
```

### validateSchema()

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

### calculateNextReview()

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

## 3. Estrategia de Repetición Espaciada

### Niveles de Dificultad

| Nivel | Nombre | Intervalo | Condición |
|-------|--------|-----------|-----------|
| 1 | Fácil | 14 días | Palabra respondida correctamente 2+ veces consecutivas |
| 2 | Intermedia | 2 sesiones (~2 días) | Palabra respondida correctamente 1 vez |
| 3 | Difícil | Siguiente sesión | Palabra fallada o vista por primera vez |

### Flujo de Repetición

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

## 4. Manejo de Deudas

### Reglas

1. **Acumulación**: Si el usuario no practica un día, se suma 1 deuda
2. **Pago**: Cada sesión completada reduce 1 deuda
3. **Tope**: Máximo 5 deudas acumuladas (no se acumula más)

### Pseudocódigo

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

## 5. Validaciones de Integridad

### Reglas de Negocio

| Validación | Descripción | Acción |
|------------|-------------|--------|
| dailyWordCount | Debe ser 10, 20 o 30 | Rechazar valor inválido |
| wordsPerSession | No puede exceder words disponibles | Seleccionar disponibles |
| duplicateWord | No repetir palabra en misma sesión | Seleccionar otra |
| sessionComplete | Todas las palabras deben ser revisadas | Marcar como incompleta |
| maxDebts | No exceder 5 deudas | Mantener en 5 |
| nextReviewDate | No puede ser en el pasado | Usar fecha actual |

### Función de Validación de Sesión

```javascript
function validateSession(session, availableWords) {
  const errors = [];
  
  if (session.wordsStudied.length === 0) {
    errors.push('Session has no words studied');
  }
  
  const duplicates = session.wordsStudied.filter(
    (word, index) => session.wordsStudied.indexOf(word) !== index
  );
  
  if (duplicates.length > 0) {
    errors.push('Duplicate words in session');
  }
  
  const unavailable = session.wordsStudied.filter(
    wordId => !availableWords.includes(wordId)
  );
  
  if (unavailable.length > 0) {
    errors.push('Words not available for study');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}
```

### Inicialización de Datos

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
