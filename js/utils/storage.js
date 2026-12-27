/**
 * StorageManager - Copia local del progreso (localStorage).
 * La app siempre lee y escribe aquí, así funciona sin conexión; SyncManager
 * se encarga de llevar esta copia a la cuenta.
 */
const StorageManager = {
  GUEST_KEY: 'englishReminder_data',
  ACCOUNT_KEY: 'englishReminder_account',
  onChange: null,

  accountId() {
    try {
      return localStorage.getItem(this.ACCOUNT_KEY);
    } catch (e) {
      return null;
    }
  },

  dataKey(accountId = this.accountId()) {
    return accountId ? `${this.GUEST_KEY}_${accountId}` : this.GUEST_KEY;
  },

  read(key) {
    try {
      return Learning.normalize(JSON.parse(localStorage.getItem(key)));
    } catch (e) {
      console.error('Error al leer datos:', e);
      return null;
    }
  },

  getData() {
    return this.read(this.dataKey());
  },

  /** Guarda sin avisar a la sincronización (la usa SyncManager) */
  write(data) {
    try {
      localStorage.setItem(this.dataKey(), JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('Error al guardar datos:', e);
      return false;
    }
  },

  update(change) {
    const data = this.getData();
    if (!data) return false;
    change(data);
    const saved = this.write(data);
    if (saved && this.onChange) this.onChange();
    return saved;
  },

  startGuest(name) {
    return this.write(Learning.emptyData(name));
  },

  /**
   * Cambia a los datos de una cuenta. Lo practicado sin cuenta en este equipo
   * se suma a ella; el nombre que ya tenga la cuenta se respeta.
   */
  openAccount(accountId, name) {
    const guest = this.read(this.GUEST_KEY);
    let data = this.read(this.dataKey(accountId));
    if (guest) {
      guest.user.name = name;
      guest.user.updatedAt = new Date(0).toISOString();
      data = Learning.merge(data, guest);
    }
    if (!data) {
      data = Learning.emptyData(name);
      data.user.updatedAt = new Date(0).toISOString();
    }
    localStorage.setItem(this.dataKey(accountId), JSON.stringify(data));
    localStorage.setItem(this.ACCOUNT_KEY, accountId);
    localStorage.removeItem(this.GUEST_KEY);
  },

  closeAccount() {
    localStorage.removeItem(this.dataKey());
    localStorage.removeItem(this.ACCOUNT_KEY);
  },

  /** Guarda la dificultad que la persona marcó para una palabra */
  rateWord(wordId, difficulty) {
    return this.update(data => {
      let word = data.words.find(w => w.id === wordId);
      if (!word) {
        word = { id: wordId, timesSeen: 0 };
        data.words.push(word);
      }
      word.difficulty = difficulty;
      word.timesSeen++;
      word.lastSeen = new Date().toISOString();
    });
  },

  saveSession({ wordsStudied, newWords, seconds }) {
    return this.update(data => {
      data.sessions.push({
        id: this.newId('session'),
        date: new Date().toISOString(),
        wordsStudied,
        newWords,
        seconds
      });
    });
  },

  addPomodoro() {
    return this.update(data => {
      data.pomodoros.push({ id: this.newId('pomodoro'), date: new Date().toISOString() });
    });
  },

  resetProgress() {
    return this.update(data => {
      data.words = [];
      data.sessions = [];
      data.pomodoros = [];
      data.resetAt = new Date().toISOString();
    });
  },

  getReminders() {
    const data = this.getData();
    return data ? data.settings.reminders.filter(r => !r.deleted) : [];
  },

  /** Crea el recordatorio, o lo cambia si ya existe */
  saveReminder(id, changes) {
    return this.update(data => {
      const list = data.settings.reminders;
      let reminder = list.find(r => r.id === id);
      if (!reminder) {
        reminder = { id: this.newId('reminder'), enabled: true, deleted: false };
        list.push(reminder);
      }
      Object.assign(reminder, changes, { updatedAt: new Date().toISOString() });
    });
  },

  // Queda marcado como borrado para que otro equipo no lo traiga de vuelta
  deleteReminder(id) {
    return this.saveReminder(id, { deleted: true });
  },

  exportData() {
    return JSON.stringify(this.getData(), null, 2);
  },

  newId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }
};

window.StorageManager = StorageManager;
