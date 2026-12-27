const SettingsComponent = {
  // Empieza en domingo, como Date.getDay()
  DAYS: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],

  init({ onBack, onSignedOut }) {
    this.onSignedOut = onSignedOut;
    this.modal = document.getElementById('reminder-modal');
    this.list = document.getElementById('reminders-list');

    const on = (id, action) => document.getElementById(id).addEventListener('click', action);
    on('settings-back-btn', onBack);
    on('sign-out-btn', () => this.signOut());
    on('add-reminder-btn', () => this.openModal());
    on('modal-cancel-btn', () => this.modal.close());
    on('export-btn', () => this.exportData());
    on('clear-data-btn', () => this.clearData());

    document.getElementById('reminder-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveReminder();
    });
    document.querySelectorAll('.day-btn').forEach(btn => {
      btn.addEventListener('click', () => this.selectDay(btn, !btn.classList.contains('selected')));
    });
  },

  show() {
    this.renderAccount();
    this.renderReminders();
  },

  renderAccount() {
    const signedIn = Boolean(StorageManager.accountId());
    document.getElementById('account-guest-actions').classList.toggle('hidden', signedIn);
    document.getElementById('account-user-actions').classList.toggle('hidden', !signedIn);
    const texts = {
      guest: 'Practicas sin cuenta: tu progreso solo está en este equipo.',
      saving: 'Guardando tu progreso…',
      saved: 'Tu progreso está guardado en tu cuenta.',
      pending: 'Hay cambios por guardar en tu cuenta. Se enviarán cuando haya conexión.',
      expired: 'Tu sesión venció. Vuelve a iniciar sesión desde el inicio para seguir guardando.'
    };
    document.getElementById('account-info').textContent = texts[SyncManager.status];
    if (signedIn) this.renderRecoveryEmail();
  },

  async renderRecoveryEmail() {
    const email = await SyncManager.recoveryEmail();
    document.getElementById('recovery-email-btn').textContent = email
      ? `Cambiar correo de recuperación (${email})`
      : 'Agregar correo de recuperación';
  },

  async signOut() {
    const btn = document.getElementById('sign-out-btn');
    btn.disabled = true;
    const synced = await SyncManager.sync();
    btn.disabled = false;
    if (!synced && !confirm('Hay progreso que no se ha podido guardar en tu cuenta. Si cierras sesión ahora, se perderá. ¿Cerrar sesión?')) {
      return;
    }
    await SyncManager.signOut();
    this.onSignedOut();
  },

  renderReminders() {
    const blocked = NotificationManager.permission() === 'denied';
    document.getElementById('reminders-desc').textContent = blocked
      ? 'Las notificaciones están bloqueadas en este navegador. Actívalas en sus ajustes para recibir avisos.'
      : 'Por ahora, los avisos llegan solo mientras la app está abierta.';

    const make = (tag, className, text = '') => {
      const node = document.createElement(tag);
      node.className = className;
      node.textContent = text;
      return node;
    };

    // Se arma con textContent: el nombre y el mensaje los escribe la persona
    this.list.replaceChildren(...StorageManager.getReminders().map(r => {
      const card = make('article', `reminder-card${r.enabled ? '' : ' disabled'}`);
      const header = make('div', 'reminder-header');
      const toggle = make('button', 'reminder-toggle');
      toggle.setAttribute('role', 'switch');
      toggle.setAttribute('aria-checked', r.enabled);
      toggle.setAttribute('aria-label', `Activar ${r.name}`);
      toggle.addEventListener('click', () => this.change(() => StorageManager.saveReminder(r.id, { enabled: !r.enabled })));
      header.append(make('strong', 'reminder-time', r.time), toggle);

      const days = r.days.length === 7
        ? 'Todos los días'
        : [1, 2, 3, 4, 5, 6, 0].filter(d => r.days.includes(d)).map(d => this.DAYS[d]).join(', ');
      const actions = make('div', 'reminder-actions');
      const edit = make('button', 'btn-link', 'Editar');
      edit.addEventListener('click', () => this.openModal(r));
      const remove = make('button', 'btn-link danger', 'Eliminar');
      remove.addEventListener('click', () => {
        if (confirm(`¿Eliminar "${r.name}"?`)) this.change(() => StorageManager.deleteReminder(r.id));
      });
      actions.append(edit, remove);

      card.append(header, make('p', 'reminder-name', r.name), make('p', 'reminder-meta', days), actions);
      return card;
    }));
  },

  change(action) {
    action();
    NotificationManager.scheduleAll();
    this.renderReminders();
  },

  selectDay(btn, selected) {
    btn.classList.toggle('selected', selected);
    btn.setAttribute('aria-pressed', selected);
  },

  openModal(reminder = null) {
    this.editingId = reminder ? reminder.id : null;
    const values = reminder || { name: '', time: '09:00', message: '¡Hora de practicar!', days: [1, 2, 3, 4, 5] };
    document.getElementById('modal-title').textContent = reminder ? 'Editar recordatorio' : 'Nuevo recordatorio';
    document.getElementById('reminder-name').value = values.name;
    document.getElementById('reminder-time').value = values.time;
    document.getElementById('reminder-message').value = values.message;
    document.getElementById('reminder-error').textContent = '';
    document.querySelectorAll('.day-btn').forEach(btn => {
      this.selectDay(btn, values.days.includes(Number(btn.dataset.day)));
    });
    this.modal.showModal();
  },

  async saveReminder() {
    const name = document.getElementById('reminder-name').value.trim();
    const time = document.getElementById('reminder-time').value;
    const message = document.getElementById('reminder-message').value.trim() || '¡Hora de practicar!';
    const days = [...document.querySelectorAll('.day-btn.selected')].map(btn => Number(btn.dataset.day));

    let error = '';
    if (!name) error = 'Escribe un nombre para el recordatorio.';
    else if (!time) error = 'Elige una hora.';
    else if (!days.length) error = 'Selecciona al menos un día.';
    document.getElementById('reminder-error').textContent = error;
    if (error) return;

    StorageManager.saveReminder(this.editingId, { name, time, message, days });
    this.modal.close();
    this.renderReminders();
    await NotificationManager.requestPermission();
    this.change(() => {});
  },

  exportData() {
    const url = URL.createObjectURL(new Blob([StorageManager.exportData()], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `english-reminder-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  },

  clearData() {
    const where = StorageManager.accountId() ? ' en todos tus equipos' : '';
    if (confirm(`Se borrarán tus palabras, tu racha y tus sesiones${where}. No se puede deshacer. ¿Borrar?`)) {
      StorageManager.resetProgress();
      alert('Tu progreso se borró. Puedes empezar de nuevo.');
    }
  }
};

window.SettingsComponent = SettingsComponent;
