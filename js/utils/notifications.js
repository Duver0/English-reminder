/**
 * NotificationManager - Recordatorios mientras la app está abierta.
 * Con la app cerrada el navegador no ejecuta estos temporizadores.
 */
const NotificationManager = {
  timers: new Map(),

  isSupported() {
    return 'Notification' in window;
  },

  permission() {
    return this.isSupported() ? Notification.permission : 'denied';
  },

  /** Debe llamarse desde un toque de la persona; si no, el navegador puede bloquearlo */
  async requestPermission() {
    if (this.permission() !== 'default') return this.permission() === 'granted';
    try {
      return (await Notification.requestPermission()) === 'granted';
    } catch (err) {
      console.error('Error al pedir permiso de notificaciones:', err);
      return false;
    }
  },

  async show(title, options = {}) {
    if (this.permission() !== 'granted') return;
    const settings = { icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', ...options };
    try {
      // En celulares "new Notification" falla: hay que usar el service worker
      const registration = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration();
      if (registration) await registration.showNotification(title, settings);
      else new Notification(title, settings);
    } catch (err) {
      console.error('Error al mostrar la notificación:', err);
    }
  },

  /** Próxima fecha en que debe sonar, o null si no tiene días */
  nextDate(reminder, now = new Date()) {
    const [hours, minutes] = reminder.time.split(':').map(Number);
    for (let ahead = 0; ahead <= 7; ahead++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + ahead, hours, minutes);
      if (date > now && reminder.days.includes(date.getDay())) return date;
    }
    return null;
  },

  schedule(reminder) {
    const date = this.nextDate(reminder);
    if (!date) return;
    this.timers.set(reminder.id, setTimeout(() => {
      const data = StorageManager.getData();
      const due = data ? Learning.stats(data).due : 0;
      this.show(reminder.name, {
        body: due > 0 ? `${reminder.message} (${due} por repasar)` : reminder.message,
        tag: `reminder-${reminder.id}`
      });
      this.schedule(reminder);
    }, date - new Date()));
  },

  scheduleAll() {
    this.timers.forEach(id => clearTimeout(id));
    this.timers.clear();
    if (this.permission() !== 'granted') return;
    StorageManager.getReminders().filter(r => r.enabled).forEach(r => this.schedule(r));
  }
};

window.NotificationManager = NotificationManager;
