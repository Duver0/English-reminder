const SettingsComponent = {
  editingReminderId: null,

  init(onBack) {
    this.onBack = onBack;
    this.setupEventListeners();
  },

  setupEventListeners() {
    document.getElementById('settings-back-btn').addEventListener('click', () => {
      if (this.onBack) this.onBack();
    });

    document.getElementById('add-reminder-btn').addEventListener('click', () => {
      this.openModal();
    });

    document.getElementById('modal-cancel-btn').addEventListener('click', () => {
      this.closeModal();
    });

    document.getElementById('modal-save-btn').addEventListener('click', () => {
      this.saveReminder();
    });

    // Day buttons
    document.querySelectorAll('.day-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.classList.toggle('selected');
      });
    });

    // Export
    document.getElementById('export-btn').addEventListener('click', () => {
      this.exportData();
    });

    // Clear data
    document.getElementById('clear-data-btn').addEventListener('click', () => {
      this.clearData();
    });
  },

  show() {
    this.renderReminders();
  },

  renderReminders() {
    const list = document.getElementById('reminders-list');
    const reminders = StorageManager.getReminders();

    if (reminders.length === 0) {
      list.innerHTML = '<p style="color: var(--text-light); text-align: center; padding: 16px;">No tienes recordatorios creados</p>';
      return;
    }

    const days = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

    list.innerHTML = reminders.map(r => `
      <div class="reminder-card ${r.enabled ? '' : 'disabled'}">
        <div class="reminder-header">
          <span class="reminder-name">${r.name}</span>
          <button class="reminder-toggle ${r.enabled ? 'active' : ''}" data-id="${r.id}"></button>
        </div>
        <div class="reminder-time">${r.time}</div>
        <div class="reminder-message">"${r.message}"</div>
        <div class="reminder-days">
          ${[0,1,2,3,4,5,6].map(d => `
            <button class="reminder-day ${r.days.includes(d) ? 'active' : ''}" disabled>${days[d]}</button>
          `).join('')}
        </div>
        <div class="reminder-actions">
          <button class="btn-edit-reminder" data-id="${r.id}">Editar</button>
          <button class="btn-delete-reminder" data-id="${r.id}">Eliminar</button>
        </div>
      </div>
    `).join('');

    // Add event listeners
    list.querySelectorAll('.reminder-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        StorageManager.toggleReminder(btn.dataset.id);
        NotificationManager.scheduleAllReminders();
        this.renderReminders();
      });
    });

    list.querySelectorAll('.btn-edit-reminder').forEach(btn => {
      btn.addEventListener('click', () => {
        const reminder = reminders.find(r => r.id === btn.dataset.id);
        if (reminder) this.openModal(reminder);
      });
    });

    list.querySelectorAll('.btn-delete-reminder').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('¿Eliminar este recordatorio?')) {
          StorageManager.deleteReminder(btn.dataset.id);
          NotificationManager.scheduleAllReminders();
          this.renderReminders();
        }
      });
    });
  },

  openModal(reminder = null) {
    this.editingReminderId = reminder ? reminder.id : null;
    const modal = document.getElementById('reminder-modal');
    const title = document.getElementById('modal-title');

    title.textContent = reminder ? 'Editar recordatorio' : 'Nuevo recordatorio';

    document.getElementById('reminder-name').value = reminder ? reminder.name : '';
    document.getElementById('reminder-time').value = reminder ? reminder.time : '09:00';
    document.getElementById('reminder-message').value = reminder ? reminder.message : '¡Hora de practicar! Material de estudio';

    // Reset days
    document.querySelectorAll('.day-btn').forEach(btn => {
      btn.classList.remove('selected');
    });

    if (reminder && reminder.days) {
      reminder.days.forEach(d => {
        const btn = document.querySelector(`.day-btn[data-day="${d}"]`);
        if (btn) btn.classList.add('selected');
      });
    } else {
      // Default: weekdays
      [1,2,3,4,5].forEach(d => {
        const btn = document.querySelector(`.day-btn[data-day="${d}"]`);
        if (btn) btn.classList.add('selected');
      });
    }

    modal.classList.remove('hidden');
  },

  closeModal() {
    document.getElementById('reminder-modal').classList.add('hidden');
    this.editingReminderId = null;
  },

  saveReminder() {
    const name = document.getElementById('reminder-name').value.trim();
    const time = document.getElementById('reminder-time').value;
    const message = document.getElementById('reminder-message').value.trim();

    if (!name) {
      alert('Escribe un nombre para el recordatorio');
      return;
    }

    const selectedDays = [];
    document.querySelectorAll('.day-btn.selected').forEach(btn => {
      selectedDays.push(parseInt(btn.dataset.day));
    });

    if (selectedDays.length === 0) {
      alert('Selecciona al menos un día');
      return;
    }

    const reminderData = { name, time, message, days: selectedDays };

    if (this.editingReminderId) {
      StorageManager.updateReminder(this.editingReminderId, reminderData);
    } else {
      StorageManager.saveReminder(reminderData);
    }

    NotificationManager.scheduleAllReminders();
    this.closeModal();
    this.renderReminders();
  },

  exportData() {
    const data = StorageManager.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-reminder-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  clearData() {
    if (confirm('¿Estás seguro? Se eliminará todo tu progreso.')) {
      if (confirm('Esta acción no se puede deshacer. ¿Continuar?')) {
        StorageManager.clearAll();
        location.reload();
      }
    }
  }
};

window.SettingsComponent = SettingsComponent;
