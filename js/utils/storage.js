/**
 * StorageManager - Módulo de persistencia para localStorage
 * English Reminder App
 */
const StorageManager = {
  KEYS: {
    DATA: 'englishReminder_data'
  },

  /**
   * Verificar si localStorage está disponible
   * @returns {boolean}
   */
  isAvailable() {
    try {
      const test = '__test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  },

  /**
   * Obtener todos los datos del usuario
   * @returns {Object|null}
   */
  getData() {
    if (!this.isAvailable()) {
      console.warn('localStorage no está disponible');
      return null;
    }
    try {
      const raw = localStorage.getItem(this.KEYS.DATA);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      console.error('Error al leer datos:', e);
      return null;
    }
  },

  /**
   * Guardar todos los datos
   * @param {Object} data
   * @returns {boolean}
   */
  saveData(data) {
    if (!this.isAvailable()) {
      console.warn('localStorage no está disponible');
      return false;
    }
    try {
      localStorage.setItem(this.KEYS.DATA, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('Error al guardar datos:', e);
      return false;
    }
  },

  /**
   * Inicializar datos para usuario nuevo
   * @param {string} userName
   * @returns {Object}
   */
  initializeData(userName) {
    const now = new Date().toISOString();
    return {
      user: {
        name: userName,
        createdAt: now,
        lastActivity: now
      },
      words: [],
      sessions: [],
      stats: {
        totalWordsLearned: 0,
        totalSessions: 0,
        currentStreak: 0,
        longestStreak: 0,
        lastSessionDate: null
      },
      settings: {
        dailyWordCount: 10,
        notificationsEnabled: false,
        notificationTime: '09:00',
        reminders: []
      },
      debts: {
        count: 0,
        maxDebts: 5
      }
    };
  },

  /**
   * Registrar una palabra estudiada
   * Guarda el progreso con seguimiento estilo Anki
   * Si la palabra ya existe, no la vuelve a guardar
   * @param {string} wordId - Identificador de la palabra
   * @returns {boolean} true si se guardó o ya existía, false en error
   */
  saveWordProgress(wordId) {
    const data = this.getData();
    if (!data) return false;

    // Verificar si la palabra ya existe en data.words por ID
    const wordIndex = data.words.findIndex(w => w.id === wordId);
    if (wordIndex >= 0) {
      // La palabra ya existe, no guardar nuevamente
      return true;
    }

    // Obtener inglés y español de PREDEFINED_WORDS por ID
    const predefinedWord = PREDEFINED_WORDS.find(w => w.id === wordId);
    if (!predefinedWord) {
      console.error(`Palabra con id ${wordId} no encontrada en PREDEFINED_WORDS`);
      return false;
    }

    // Guardar con seguimiento de progreso Anki-style
    // timesSeen empieza en 1 (primera vez que se ve),
    // lastSeenSession es la fecha actual,
    // status es "new"
    const wordData = {
      id: wordId,
      english: predefinedWord.english,
      spanish: predefinedWord.spanish,
      timesSeen: 1,
      lastSeenSession: new Date().toISOString(),
      status: "new"
    };

    data.words.push(wordData);
    return this.saveData(data);
  },

  /**
   * Obtener palabras pendientes de revisión
   * Desde que no usamos nextReview/difficulty levels,
   * retornamos palabras que necesitan más exposición
   * (status "review" o timesSeen < 3)
   * @returns {Array}
   */
  getPendingWords() {
    const data = this.getData();
    if (!data) return [];

    // Retornar palabras que tienen status "review" o tienen timesSeen < 3
    // (necesitan más exposición para ser dominadas)
    return data.words.filter(word => {
      return word.status === "review" || word.timesSeen < 3;
    });
  },

  /**
   * Algoritmo para seleccionar palabras para una sesión
   * Mezcla palabras nuevas y de repaso según la configuración
   * (Estilo Anki/mixer de palabras)
   * @param {number} selectedCount - Total de palabras por sesión
   * @param {number} newWordsCount - Límite de palabras nuevas permitido
   * @param {Array} localStorageWords - Palabras actualmente en localStorage
   * @param {Array} predefinedWords - Palabras predefinidas disponibles
   * @returns {Array} - Arreglo de selectedCount palabras únicas
   */
  selectWordsForSession(selectedCount, newWordsCount, localStorageWords, predefinedWords) {
    // a. storedIds = new Set(localStorageWords.map(w => w.id))
    const storedIds = new Set(localStorageWords.map(w => w.id));

    // b. availableNewWords = predefinedWords.filter(w => !storedIds.has(w.id))
    const availableNewWords = predefinedWords.filter(w => !storedIds.has(w.id));

    // c. isLocalStorageEmpty = localStorageWords.length === 0
    const isLocalStorageEmpty = localStorageWords.length === 0;

    // d. maxNewWords = isLocalStorageEmpty ? selectedCount : Math.min(newWordsCount, availableNewWords.length, selectedCount)
    const maxNewWords = isLocalStorageEmpty
      ? selectedCount
      : Math.min(newWordsCount, availableNewWords.length, selectedCount);

    // e. reviewWordsCount = selectedCount - maxNewWords
    const reviewWordsCount = selectedCount - maxNewWords;

    // Helper: Shuffle array usando Fisher-Yates
    const shuffle = (arr) => {
      const result = [...arr];
      for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
      }
      return result;
    };

    // f. newWords = shuffle(availableNewWords).slice(0, maxNewWords).map(w => ({id: w.id, english: w.english, spanish: w.spanish, status: "new"}))
    const newWords = shuffle(availableNewWords)
      .slice(0, maxNewWords)
      .map(w => ({
        id: w.id,
        english: w.english,
        spanish: w.spanish,
        status: "new"
      }));

    // g. reviewWords = shuffle(localStorageWords).slice(0, reviewWordsCount).map(w => ({...w, status: "review"}))
    // localStorageWords solo tienen {id, english, spanish}, así que agregamos status
    const reviewWords = shuffle(localStorageWords)
      .slice(0, reviewWordsCount)
      .map(w => ({
        ...w,
        status: "review"
      }));

    // h. Return [...newWords, ...reviewWords] - total should be selectedCount unique words
    return [...newWords, ...reviewWords];
  },

  /**
   * Actualizar el estado de una palabra después de practicar
   * Sistema de repetición espaciada estilo Anki
   * @param {string} wordId - ID de la palabra a actualizar
   * @param {Object} localStorageData - Datos completos del localStorage
   * @returns {boolean} true si se actualizó correctamente
   */
  updateWordStatus(wordId, localStorageData) {
    const data = this.getData();
    if (!data) return false;

    // Find word in data.words by id
    const wordIndex = data.words.findIndex(w => w.id === wordId);
    if (wordIndex === -1) {
      console.error(`Palabra con id ${wordId} no encontrada en data.words`);
      return false;
    }

    // Incrementar timesSeen++
    data.words[wordIndex].timesSeen++;

    // Actualizar lastSeenSession = new Date().toISOString()
    data.words[wordIndex].lastSeenSession = new Date().toISOString();

    // Si timesSeen >= 3, set status = "known"
    // Si timesSeen < 3 y status no es "known", set status = "review"
    // (mantener estado anterior si ya es "known")
    if (data.words[wordIndex].timesSeen >= 3) {
      data.words[wordIndex].status = "known";
    } else if (data.words[wordIndex].status !== "known") {
      data.words[wordIndex].status = "review";
    }

    // Guardar datos
    return this.saveData(data);
  },

  /**
   * Registrar sesión completada
   * @param {Object} sessionData
   * @returns {boolean}
   */
  saveSession(sessionData, newWordsCount) {
    const data = this.getData();
    if (!data) return false;

    const session = {
      id: 'session_' + Date.now(),
      date: new Date().toISOString(),
      wordsStudied: sessionData.wordsStudied || 0,
      // correctAnswers tracking removido - se establece en 0
      correctAnswers: 0,
      totalQuestions: sessionData.totalQuestions || 0,
      duration: sessionData.duration || 0,
      ...sessionData
    };

    data.sessions.push(session);
    data.stats.totalSessions++;

    // Calcular nuevas palabras agregadas usando newWordsCount parámetro
    // Ahora totalWordsLearned se deriva de data.words.length
    // Para consistencia, establecemos el valor basado en la longitud actual
    data.stats.totalWordsLearned = data.words.length;

    data.user.lastActivity = new Date().toISOString();

    return this.saveData(data);
  },

  /**
   * Calcular deudas pendientes
   * @returns {number}
   */
  calculateDebts() {
    const data = this.getData();
    if (!data) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastSession = data.stats.lastSessionDate;
    if (!lastSession) return 0;

    const lastDate = new Date(lastSession);
    lastDate.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - lastDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    let newDebts = 0;
    if (diffDays > 1) {
      newDebts = diffDays - 1;
    }

    const totalDebts = Math.min(data.debts.count + newDebts, data.debts.maxDebts);
    data.debts.count = totalDebts;

    this.saveData(data);
    return totalDebts;
  },

  /**
   * Pagar una deuda
   * @returns {boolean}
   */
  payDebt() {
    const data = this.getData();
    if (!data) return false;

    if (data.debts.count > 0) {
      data.debts.count--;
      this.saveData(data);
      return true;
    }
    return false;
  },

  /**
   * Actualizar racha
   * @returns {number}
   */
  updateStreak() {
    const data = this.getData();
    if (!data) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastSession = data.stats.lastSessionDate;
    if (!lastSession) {
      data.stats.currentStreak = 1;
      data.stats.longestStreak = Math.max(data.stats.longestStreak, 1);
      data.stats.lastSessionDate = today.toISOString();
      this.saveData(data);
      return data.stats.currentStreak;
    }

    const lastDate = new Date(lastSession);
    lastDate.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - lastDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      // Hoy ya se practicó, no cambiar racha
    } else if (diffDays === 1) {
      // Ayer se practicó, incrementar racha
      data.stats.currentStreak++;
    } else {
      // Más de un día, reiniciar racha
      data.stats.currentStreak = 1;
    }

    data.stats.longestStreak = Math.max(data.stats.longestStreak, data.stats.currentStreak);
    data.stats.lastSessionDate = today.toISOString();

    this.saveData(data);
    return data.stats.currentStreak;
  },

  /**
   * Obtener estadísticas
   * @returns {Object|null}
   */
  getStats() {
    const data = this.getData();
    if (!data) return null;

    // Contar palabras por estado para exposureStats
    const statusCounts = {
      new: 0,
      review: 0,
      known: 0
    };

    data.words.forEach(word => {
      if (statusCounts[word.status] !== undefined) {
        statusCounts[word.status]++;
      }
    });

    return {
      ...data.stats,
      totalWordsInBank: data.words.length,
      pendingReviews: this.getPendingWords().length,
      currentDebts: data.debts.count,
      exposureStats: statusCounts
    };
  },

  /**
   * Verificar si es primera vez del usuario
   * @returns {boolean}
   */
  isFirstTime() {
    return !this.isAvailable() || localStorage.getItem(this.KEYS.DATA) === null;
  },

  /**
   * Obtener nombre del usuario
   * @returns {string|null}
   */
  getUserName() {
    const data = this.getData();
    if (!data || !data.user) return null;
    return data.user.name;
  },

  /**
   * Exportar datos como JSON
   * @returns {string|null}
   */
  exportData() {
    const data = this.getData();
    if (!data) return null;
    return JSON.stringify(data, null, 2);
  },

  /**
   * Importar datos desde JSON
   * @param {string} jsonString
   * @returns {boolean}
   */
  importData(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (!data || !data.user || !data.words) {
        console.error('Formato de datos inválido');
        return false;
      }
      return this.saveData(data);
    } catch (e) {
      console.error('Error al importar datos:', e);
      return false;
    }
  },

  /**
   * Obtener todos los recordatorios
   * @returns {Array}
   */
  getReminders() {
    const data = this.getData();
    return data && data.settings && data.settings.reminders ? data.settings.reminders : [];
  },

  /**
   * Guardar un recordatorio nuevo
   * @param {Object} reminder
   * @returns {Object|false}
   */
  saveReminder(reminder) {
    const data = this.getData();
    if (!data) return false;

    if (!data.settings.reminders) {
      data.settings.reminders = [];
    }

    const newReminder = {
      id: `reminder_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: reminder.name || 'Recordatorio',
      time: reminder.time || '09:00',
      message: reminder.message || '¡Hora de practicar!',
      enabled: true,
      days: reminder.days || [1, 2, 3, 4, 5],
      createdAt: new Date().toISOString()
    };

    data.settings.reminders.push(newReminder);
    this.saveData(data);
    return newReminder;
  },

  /**
   * Actualizar un recordatorio
   * @param {string} id
   * @param {Object} updates
   * @returns {boolean}
   */
  updateReminder(id, updates) {
    const data = this.getData();
    if (!data || !data.settings.reminders) return false;

    const index = data.settings.reminders.findIndex(r => r.id === id);
    if (index === -1) return false;

    data.settings.reminders[index] = { ...data.settings.reminders[index], ...updates };
    this.saveData(data);
    return true;
  },

  /**
   * Eliminar un recordatorio
   * @param {string} id
   * @returns {boolean}
   */
  deleteReminder(id) {
    const data = this.getData();
    if (!data || !data.settings.reminders) return false;

    data.settings.reminders = data.settings.reminders.filter(r => r.id !== id);
    this.saveData(data);
    return true;
  },

  /**
   * Toggle recordatorio (activar/desactivar)
   * @param {string} id
   * @returns {boolean|undefined}
   */
  toggleReminder(id) {
    const data = this.getData();
    if (!data || !data.settings.reminders) return false;

    const reminder = data.settings.reminders.find(r => r.id === id);
    if (!reminder) return false;

    reminder.enabled = !reminder.enabled;
    this.saveData(data);
    return reminder.enabled;
  },

  /**
   * Obtener recordatorios activos para un día específico
   * @param {number} dayOfWeek - 0=domingo, 1=lunes, ..., 6=sábado
   * @returns {Array}
   */
  getActiveRemindersForDay(dayOfWeek) {
    return this.getReminders().filter(r => r.enabled && r.days.includes(dayOfWeek));
  },

  /**
   * Verificar si hay datos antiguos y migrarlos
   * @returns {void}
   */
  migrateData() {
    const data = this.getData();
    if (!data) return;

    // Agregar settings si no existe
    if (!data.settings) {
      data.settings = { dailyWordCount: 10, notificationsEnabled: false, notificationTime: '09:00', reminders: [] };
    }
    if (!data.settings.reminders) {
      data.settings.reminders = [];
    }

    this.saveData(data);
  },

  /**
   * Limpiar todos los datos
   * @returns {boolean}
   */
  clearAll() {
    if (!this.isAvailable()) {
      return false;
    }
    try {
      localStorage.removeItem(this.KEYS.DATA);
      return true;
    } catch (e) {
      console.error('Error al limpiar datos:', e);
      return false;
    }
  }
};

// Exponer globalmente
window.StorageManager = StorageManager;