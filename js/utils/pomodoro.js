/**
 * Pomodoro - 25 minutos de práctica y 5 de descanso; cada 4, un descanso de 15.
 *
 * El tiempo de práctica solo avanza con la práctica en pantalla: al salir de ella
 * o cambiar de aplicación queda en pausa. El descanso sí corre con el reloj.
 */
const Pomodoro = {
  KEY: 'englishReminder_pomodoro',
  FOCUS_MS: 25 * 60000,
  BREAK_MS: 5 * 60000,
  LONG_BREAK_MS: 15 * 60000,
  CYCLE: 4,

  phase: 'focus',
  focusLeft: 25 * 60000,
  breakEndsAt: 0,
  lastTick: 0,

  /** isFocusing() dice si la práctica está en pantalla */
  init({ isFocusing, onTick, onBreakEnd }) {
    Object.assign(this, { isFocusing, onTick, onBreakEnd });
    try {
      const saved = JSON.parse(localStorage.getItem(this.KEY)) || {};
      if (saved.phase === 'break' && saved.breakEndsAt > Date.now()) {
        this.phase = 'break';
        this.breakEndsAt = saved.breakEndsAt;
      } else if (saved.phase === 'focus' && saved.focusLeft > 0 && saved.focusLeft <= this.FOCUS_MS) {
        this.focusLeft = saved.focusLeft;
      }
    } catch (e) {
      console.warn('No se pudo leer el pomodoro guardado:', e);
    }
    this.lastTick = Date.now();
    setInterval(() => this.tick(), 250);
    window.addEventListener('pagehide', () => this.save());
  },

  tick(now = Date.now()) {
    // Si el equipo estuvo dormido, ese rato no cuenta como práctica
    const elapsed = Math.min(Math.max(0, now - this.lastTick), 2000);
    this.lastTick = now;
    if (this.phase === 'break') {
      if (now >= this.breakEndsAt) this.endBreak(true);
    } else if (this.focusLeft > 0 && !document.hidden && this.isFocusing()) {
      this.focusLeft = Math.max(0, this.focusLeft - elapsed);
      if (this.focusLeft === 0) {
        StorageManager.addPomodoro();
        this.save();
        this.chime();
      }
    }
    this.onTick();
  },

  isBreakDue() {
    return this.phase === 'focus' && this.focusLeft === 0;
  },

  startBreak(doneToday) {
    this.phase = 'break';
    this.breakEndsAt = Date.now() + this.breakLength(doneToday);
    this.save();
  },

  breakLength(doneToday) {
    return doneToday > 0 && doneToday % this.CYCLE === 0 ? this.LONG_BREAK_MS : this.BREAK_MS;
  },

  endBreak(finished = false) {
    this.phase = 'focus';
    this.focusLeft = this.FOCUS_MS;
    this.save();
    if (finished) this.chime();
    this.onBreakEnd(finished);
  },

  timeLeft() {
    const ms = this.phase === 'break' ? this.breakEndsAt - Date.now() : this.focusLeft;
    const seconds = Math.ceil(Math.max(0, ms) / 1000);
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  },

  save() {
    try {
      localStorage.setItem(this.KEY, JSON.stringify({
        phase: this.phase, focusLeft: this.focusLeft, breakEndsAt: this.breakEndsAt
      }));
    } catch (e) {
      console.warn('No se pudo guardar el pomodoro:', e);
    }
  },

  /** Dos notas cortas; si el navegador no permite sonido, no pasa nada */
  chime() {
    try {
      this.audio = this.audio || new AudioContext();
      this.audio.resume();
      [660, 880].forEach((frequency, i) => {
        const start = this.audio.currentTime + i * 0.25;
        const oscillator = this.audio.createOscillator();
        const gain = this.audio.createGain();
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.2, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
        oscillator.connect(gain).connect(this.audio.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.5);
      });
      if (navigator.vibrate) navigator.vibrate(200);
    } catch (e) {
      console.warn('No se pudo reproducir el sonido:', e);
    }
  }
};

window.Pomodoro = Pomodoro;
