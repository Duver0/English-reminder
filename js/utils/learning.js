/**
 * Learning - Reglas de estudio, sin acceso al navegador ni a la red.
 *
 * Repetición espaciada (ver README):
 *   Difícil    -> vuelve en la siguiente sesión
 *   Intermedia -> vuelve en 2 sesiones
 *   Fácil      -> vuelve en 14 días
 *
 * Racha, deudas y totales se calculan siempre a partir de las sesiones guardadas,
 * así el resultado es el mismo en todos los equipos de una cuenta.
 */
const Learning = {
  DIFFICULTIES: ['difficult', 'intermediate', 'easy'],
  EASY_DAYS: 14,
  INTERMEDIATE_SESSIONS: 2,
  MAX_DEBTS: 5,

  // Palabras que estaban repetidas en dos temas: su progreso pasa a la que quedó.
  // No reutilizar estos ids en el banco.
  REPLACED_IDS: {
    work_3: 'technology_4',
    technology_1: 'work_11',
    technology_2: 'work_12',
    emotions_6: 'health_8'
  },

  /** Número de día local; restar dos da días de calendario, sin líos de horario de verano */
  dayNumber(date) {
    const d = new Date(date);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  },

  emptyData(name, now = new Date()) {
    const iso = now.toISOString();
    return {
      version: 2,
      user: { name, createdAt: iso, updatedAt: iso },
      words: [],
      sessions: [],
      pomodoros: [],
      settings: { reminders: [] },
      resetAt: null
    };
  },

  /** Convierte datos de versiones anteriores (o incompletos) al formato actual */
  normalize(raw) {
    if (!raw || typeof raw !== 'object' || !raw.user) return null;
    const epoch = new Date(0).toISOString();
    const iso = (value) => {
      const d = new Date(value || NaN);
      return isNaN(d) ? null : d.toISOString();
    };
    const createdAt = iso(raw.user.createdAt) || epoch;

    const words = new Map();
    for (const w of Array.isArray(raw.words) ? raw.words : []) {
      const savedId = w && (w.id || w.wordId);
      if (!savedId) continue;
      const id = this.REPLACED_IDS[savedId] || savedId;
      const entry = {
        id,
        // Los datos viejos no guardaban la dificultad: se repasan pronto
        difficulty: this.DIFFICULTIES.includes(w.difficulty) ? w.difficulty : 'intermediate',
        timesSeen: Number(w.timesSeen) || 1,
        lastSeen: iso(w.lastSeen || w.lastSeenSession || w.lastReviewed) || createdAt
      };
      // Si se estudiaron las dos repetidas, vale la respuesta más reciente
      const previous = words.get(id);
      if (!previous || entry.lastSeen >= previous.lastSeen) words.set(id, entry);
    }

    const sessions = new Map();
    for (const s of Array.isArray(raw.sessions) ? raw.sessions : []) {
      const date = s && iso(s.date);
      if (!date) continue;
      const id = s.id || `session_${date}`;
      sessions.set(id, {
        id,
        date,
        wordsStudied: Number(s.wordsStudied) || 0,
        newWords: Number(s.newWords ?? s.newWordsCount) || 0,
        seconds: Number(s.seconds) || (Number(s.duration) || 0) * 60
      });
    }

    const pomodoros = (Array.isArray(raw.pomodoros) ? raw.pomodoros : [])
      .filter(p => p && p.id && iso(p.date))
      .map(p => ({ id: String(p.id), date: iso(p.date) }));

    const reminders = ((raw.settings && raw.settings.reminders) || [])
      .filter(r => r && r.id)
      .map(r => ({
        id: String(r.id),
        name: String(r.name || 'Recordatorio'),
        time: /^\d{2}:\d{2}$/.test(r.time) ? r.time : '09:00',
        message: String(r.message || '¡Hora de practicar!'),
        days: (Array.isArray(r.days) ? r.days : []).filter(d => Number.isInteger(d) && d >= 0 && d <= 6),
        enabled: r.enabled !== false,
        deleted: r.deleted === true,
        updatedAt: iso(r.updatedAt || r.createdAt) || epoch
      }));

    return {
      version: 2,
      user: {
        name: String(raw.user.name || ''),
        createdAt,
        updatedAt: iso(raw.user.updatedAt) || createdAt
      },
      words: [...words.values()],
      sessions: [...sessions.values()].sort((a, b) => a.date.localeCompare(b.date)),
      pomodoros,
      settings: { reminders },
      resetAt: iso(raw.resetAt)
    };
  },

  /** Une dos copias del progreso sin perder nada. El orden de los argumentos no importa. */
  merge(a, b) {
    if (!a) return b;
    if (!b) return a;
    const byId = (listA, listB, pick) => {
      const out = new Map(listA.map(x => [x.id, x]));
      for (const x of listB) out.set(x.id, out.has(x.id) ? pick(out.get(x.id), x) : x);
      return [...out.values()].sort((x, y) => (x.id < y.id ? -1 : 1));
    };
    const resetAt = [a.resetAt, b.resetAt].filter(Boolean).sort().pop() || null;
    const alive = (date) => !resetAt || date > resetAt;

    return {
      version: 2,
      user: {
        ...(b.user.updatedAt + b.user.name > a.user.updatedAt + a.user.name ? b.user : a.user),
        createdAt: a.user.createdAt < b.user.createdAt ? a.user.createdAt : b.user.createdAt
      },
      words: byId(a.words, b.words, (x, y) => ({
        ...(y.lastSeen > x.lastSeen ? y : x),
        timesSeen: Math.max(x.timesSeen, y.timesSeen)
      })).filter(w => alive(w.lastSeen)),
      sessions: byId(a.sessions, b.sessions, x => x)
        .filter(s => alive(s.date))
        .sort((x, y) => x.date.localeCompare(y.date)),
      pomodoros: byId(a.pomodoros, b.pomodoros, x => x).filter(p => alive(p.date)),
      settings: {
        reminders: byId(a.settings.reminders, b.settings.reminders,
          (x, y) => (y.updatedAt > x.updatedAt ? y : x))
      },
      resetAt
    };
  },

  /** ¿Toca repasar esta palabra en la próxima sesión? */
  isDue(word, sessions, now = new Date()) {
    if (word.difficulty === 'easy') {
      return this.dayNumber(now) - this.dayNumber(word.lastSeen) >= this.EASY_DAYS;
    }
    if (word.difficulty === 'intermediate') {
      // La sesión en que se vio cuenta 1; al llegar a 2 ya descansó una sesión
      return sessions.filter(s => s.date >= word.lastSeen).length >= this.INTERMEDIATE_SESSIONS;
    }
    return true;
  },

  dueWords(data, now = new Date()) {
    const rank = (w) => this.DIFFICULTIES.indexOf(w.difficulty);
    return data.words
      .filter(w => this.isDue(w, data.sessions, now))
      .sort((a, b) => rank(a) - rank(b) || a.lastSeen.localeCompare(b.lastSeen));
  },

  shuffle(list, random = Math.random) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  },

  /**
   * Cuántas palabras nuevas se pueden elegir para una sesión de "total" palabras.
   * El mínimo existe porque solo se puede repasar lo que ya se estudió.
   */
  newWordLimits(data, bank, total) {
    const inBank = new Set(bank.map(w => w.id));
    const studied = data.words.filter(w => inBank.has(w.id)).length;
    return {
      min: Math.max(0, total - studied),
      max: Math.min(total, bank.length - studied)
    };
  },

  /**
   * Arma una sesión con exactamente "newCount" palabras nuevas y el resto de repaso.
   * El repaso toma primero lo que ya toca y completa con lo visto hace más tiempo.
   */
  buildSession(data, bank, total, newCount, now = new Date(), random = Math.random) {
    const { min, max } = this.newWordLimits(data, bank, total);
    const news = Math.min(Math.max(newCount, min), max);
    const inBank = new Map(bank.map(w => [w.id, w]));
    const studied = new Set(data.words.map(w => w.id));
    const known = data.words.filter(w => inBank.has(w.id));
    const due = this.dueWords(data, now).filter(w => inBank.has(w.id));
    const dueIds = new Set(due.map(w => w.id));
    const early = known
      .filter(w => !dueIds.has(w.id))
      .sort((a, b) => a.lastSeen.localeCompare(b.lastSeen));

    const review = [...due, ...early].slice(0, total - news);
    const fresh = this.shuffle(bank.filter(w => !studied.has(w.id)), random).slice(0, news);
    return {
      words: this.shuffle([...review, ...fresh].map(w => inBank.get(w.id)), random),
      newIds: fresh.map(w => w.id),
      newCount: fresh.length,
      reviewCount: review.length
    };
  },

  /** Racha, deudas y totales */
  stats(data, now = new Date()) {
    const today = this.dayNumber(now);
    const days = [...new Set(data.sessions.map(s => this.dayNumber(s.date)))].sort((a, b) => a - b);

    let run = 0;
    let longest = 0;
    days.forEach((day, i) => {
      run = i > 0 && day - days[i - 1] === 1 ? run + 1 : 1;
      longest = Math.max(longest, run);
    });
    const lastDay = days[days.length - 1];
    const streak = days.length && today - lastDay <= 1 ? run : 0;

    // Cada día sin practicar suma una deuda (máximo 5); cada sesión paga una
    let debts = 0;
    let previous = null;
    const addMissed = (day) => {
      if (previous !== null) debts = Math.min(this.MAX_DEBTS, debts + Math.max(0, day - previous - 1));
    };
    for (const s of data.sessions) {
      const day = this.dayNumber(s.date);
      addMissed(day);
      debts = Math.max(0, debts - 1);
      previous = day;
    }
    addMissed(today);

    return {
      streak,
      longestStreak: longest,
      debts,
      practicedToday: lastDay === today,
      totalSessions: data.sessions.length,
      studied: data.words.length,
      mastered: data.words.filter(w => w.difficulty === 'easy').length,
      due: this.dueWords(data, now).length,
      pomodorosToday: data.pomodoros.filter(p => this.dayNumber(p.date) === today).length
    };
  },

  /** Texto estable para comparar dos copias aunque cambie el orden de las claves */
  fingerprint(value) {
    if (Array.isArray(value)) return `[${value.map(v => this.fingerprint(v)).join()}]`;
    if (value && typeof value === 'object') {
      return `{${Object.keys(value).sort().map(k => `${k}:${this.fingerprint(value[k])}`).join()}}`;
    }
    return JSON.stringify(value ?? null);
  }
};

if (typeof window !== 'undefined') window.Learning = Learning;
if (typeof module !== 'undefined') module.exports = Learning;
