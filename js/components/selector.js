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
    this.count = 10;
    this.newWords = 5;
    this.sessionBtns = document.querySelectorAll('.session-btn');
    this.slider = document.getElementById('mix-slider');

    this.sessionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // La mitad nuevas es un buen punto de partida para cada tamaño
        this.count = Number(btn.dataset.count);
        this.newWords = this.count / 2;
        this.renderOptions();
      });
    });
    this.slider.addEventListener('input', () => {
      this.newWords = Number(this.slider.value);
      this.renderOptions();
    });
    document.getElementById('start-session-btn').addEventListener('click', () => this.onStart(this.plan()));
    document.getElementById('settings-btn').addEventListener('click', onSettings);
    document.getElementById('account-notice').addEventListener('click', () => {
      onAccount(SyncManager.status === 'expired' ? 'signin' : 'signup');
    });
  },

  plan() {
    return Learning.buildSession(StorageManager.getData(), PREDEFINED_WORDS, this.count, this.newWords);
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
    const available = PREDEFINED_WORDS.length - data.words.length;
    const max = Math.max(0, Math.min(this.count, available));
    this.newWords = Math.min(this.newWords, max);

    this.sessionBtns.forEach(btn => {
      const selected = Number(btn.dataset.count) === this.count;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-pressed', selected);
    });

    // Sin nada que repasar todavía, todas las palabras son nuevas y no hay nada que elegir
    const canChoose = data.words.length > 0 && max > 0;
    document.getElementById('mix-section').classList.toggle('hidden', !canChoose);
    this.slider.max = max;
    this.slider.value = this.newWords;
    this.slider.style.setProperty('--fill', `${max ? (this.newWords / max) * 100 : 0}%`);
    document.getElementById('mix-value').textContent = this.newWords;

    const { newCount, reviewCount } = this.plan();
    const parts = [];
    if (reviewCount) parts.push(`${reviewCount} de repaso`);
    if (newCount) parts.push(newCount === 1 ? '1 nueva' : `${newCount} nuevas`);
    const reason = canChoose && newCount > this.newWords ? '. Todavía hay pocas por repasar.' : '';
    document.getElementById('mix-description').textContent = `Tu sesión: ${parts.join(' + ')}${reason}`;
  }
};

window.SelectorComponent = SelectorComponent;
