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
        notificationTime: '09:00'
      },
      debts: {
        count: 0,
        maxDebts: 5
      }
    };
  },

  /**
   * Registrar una palabra estudiada
   * @param {string} wordId
   * @param {string} difficulty - 'facil', 'intermedia', 'dificil'
   * @param {string} example
   * @returns {boolean}
   */
  saveWordProgress(wordId, difficulty, example) {
    const data = this.getData();
    if (!data) return false;

    const now = new Date();
    let nextReview;

    switch (difficulty) {
      case 'facil':
        nextReview = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString();
        break;
      case 'intermedia':
        // 2 sesiones = aproximadamente 2 días
        nextReview = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString();
        break;
      case 'dificil':
        // siguiente sesión = mañana
        nextReview = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString();
        break;
      default:
        nextReview = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString();
    }

    const wordIndex = data.words.findIndex(w => w.id === wordId);

    const wordData = {
      id: wordId,
      difficulty: difficulty,
      example: example,
      nextReview: nextReview,
      studiedAt: now.toISOString(),
      reviewCount: 0
    };

    if (wordIndex >= 0) {
      wordData.reviewCount = (data.words[wordIndex].reviewCount || 0) + 1;
      data.words[wordIndex] = wordData;
    } else {
      data.words.push(wordData);
    }

    return this.saveData(data);
  },

  /**
   * Obtener palabras pendientes de revisión
   * @returns {Array}
   */
  getPendingWords() {
    const data = this.getData();
    if (!data) return [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return data.words.filter(word => {
      const nextReview = new Date(word.nextReview);
      nextReview.setHours(0, 0, 0, 0);
      return nextReview <= today;
    });
  },

  /**
   * Registrar sesión completada
   * @param {Object} sessionData
   * @returns {boolean}
   */
  saveSession(sessionData) {
    const data = this.getData();
    if (!data) return false;

    const session = {
      id: 'session_' + Date.now(),
      date: new Date().toISOString(),
      wordsStudied: sessionData.wordsStudied || 0,
      correctAnswers: sessionData.correctAnswers || 0,
      totalQuestions: sessionData.totalQuestions || 0,
      duration: sessionData.duration || 0,
      ...sessionData
    };

    data.sessions.push(session);
    data.stats.totalSessions++;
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

    return {
      ...data.stats,
      totalWordsInBank: data.words.length,
      pendingReviews: this.getPendingWords().length,
      currentDebts: data.debts.count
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
