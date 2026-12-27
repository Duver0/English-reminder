const SelectorComponent = {
  SYNC_TEXT: {
    guest: '',
    saving: 'Guardando…',
    saved: 'Progreso guardado en tu cuenta',
    pending: 'Se guardará en tu cuenta cuando haya conexión',
    expired: ''
  },

  init({ onStart, onSettings, onAccount }) {
    this.onStart = onStart;
    this.loadChoice();
    this.sessionBtns = document.querySelectorAll('.session-btn');
    this.slider = document.getElementById('mix-slider');

    this.sessionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.count = Number(btn.dataset.count);
        this.saveChoice();
      });
    });
    this.slider.addEventListener('input', () => {
      this.newWords = Number(this.slider.value);
      this.saveChoice();
    });
    document.getElementById('start-session-btn').addEventListener('click', () => this.onStart(this.plan()));
    document.getElementById('settings-btn').addEventListener('click', onSettings);
    document.getElementById('account-notice').addEventListener('click', () => {
      onAccount(SyncManager.status === 'expired' ? 'signin' : 'signup');
    });
  },

  loadChoice() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem('englishReminder_choice'));
    } catch (e) {
      console.warn('No se pudo leer la última elección:', e);
    }
    this.count = saved && [10, 20, 30].includes(saved.count) ? saved.count : 10;
    this.newWords = saved && Number.isInteger(saved.newWords) ? saved.newWords : 5;
  },

  saveChoice() {
    localStorage.setItem('englishReminder_choice', JSON.stringify({ count: this.count, newWords: this.newWords }));
    this.renderOptions();
  },

  /** Lo que la persona eligió, dentro de lo que hoy es posible */
  newCount() {
    const { min, max } = Learning.newWordLimits(StorageManager.getData(), PREDEFINED_WORDS, this.count);
    return Math.min(Math.max(this.newWords, min), max);
  },

  plan() {
    return Learning.buildSession(StorageManager.getData(), PREDEFINED_WORDS, this.count, this.newCount());
  },

  show() {
    const data = StorageManager.getData();
    if (!data) return;
    const stats = Learning.stats(data);

    document.getElementById('greeting').textContent = `Hola, ${data.user.name}`;
    document.getElementById('stat-streak').textContent = stats.streak === 1 ? '1 día' : `${stats.streak} días`;
    document.getElementById('stat-due').textContent = stats.due;
    document.getElementById('stat-mastered').textContent = `${stats.mastered}/${PREDEFINED_WORDS.length}`;

    const debt = document.getElementById('debt-alert');
    debt.classList.toggle('hidden', stats.debts === 0);
    debt.textContent = stats.debts === 1
      ? 'Tienes 1 sesión pendiente. Completa una para ponerte al día.'
      : `Tienes ${stats.debts} sesiones pendientes. Cada sesión que completes descuenta una.`;

    document.getElementById('pomodoro-today').textContent = `· ${stats.pomodorosToday} hoy`;
    document.getElementById('pomodoro-desc').textContent = Pomodoro.focusLeft < Pomodoro.FOCUS_MS && Pomodoro.focusLeft > 0
      ? `Tienes uno en pausa: le quedan ${Pomodoro.timeLeft()}.`
      : '25 minutos de práctica y 5 de descanso.';

    this.renderStatus();
    this.renderOptions();
  },

  renderStatus() {
    const { status } = SyncManager;
    const text = document.getElementById('sync-status');
    text.textContent = this.SYNC_TEXT[status];
    const notice = document.getElementById('account-notice');
    notice.classList.toggle('hidden', status !== 'guest' && status !== 'expired');
    notice.textContent = status === 'expired'
      ? 'Tu sesión venció. Inicia sesión para seguir guardando en tu cuenta.'
      : 'Tu progreso solo está en este equipo. Crea una cuenta para no perderlo.';
  },

  renderOptions() {
    const data = StorageManager.getData();
    const { min, max } = Learning.newWordLimits(data, PREDEFINED_WORDS, this.count);
    const newCount = this.newCount();
    const reviewCount = this.count - newCount;

    this.sessionBtns.forEach(btn => {
      const selected = Number(btn.dataset.count) === this.count;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-pressed', selected);
    });

    document.getElementById('mix-section').classList.toggle('hidden', min >= max);
    this.slider.min = min;
    this.slider.max = max;
    this.slider.value = newCount;
    this.slider.style.setProperty('--fill', `${max > min ? ((newCount - min) / (max - min)) * 100 : 0}%`);
    this.slider.setAttribute('aria-valuetext', `${newCount} nuevas y ${reviewCount} de repaso`);
    document.getElementById('mix-new').textContent = newCount;
    document.getElementById('mix-review').textContent = reviewCount;

    // Explica el límite cuando no se puede elegir todo el rango
    let hint = '';
    if (data.words.length === 0) hint = `Serán ${newCount} nuevas: todavía no tienes palabras para repasar.`;
    else if (min > 0) hint = `Por ahora puedes repasar hasta ${this.count - min}: son las que ya estudiaste.`;
    else if (max === 0) hint = 'Ya viste todas las palabras: la sesión es de repaso.';
    else if (max < this.count) hint = `Solo ${max === 1 ? 'queda 1 palabra nueva' : `quedan ${max} palabras nuevas`}.`;
    document.getElementById('mix-description').textContent = hint;
  }
};

window.SelectorComponent = SelectorComponent;
