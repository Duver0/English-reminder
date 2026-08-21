const NotificationManager = {
  scheduledReminders: new Map(), // Track scheduled timeouts

  init() {
    this.permission = 'Notification' in window ? Notification.permission : 'denied';
    // Migrar datos antiguos si existen
    StorageManager.migrateData();
  },

  async requestPermission() {
    if (!('Notification' in window)) {
      console.log('Notifications not supported');
      return false;
    }
    
    if (this.permission === 'granted') return true;
    if (this.permission === 'denied') return false;
    
    try {
      const result = await Notification.requestPermission();
      this.permission = result;
      return result === 'granted';
    } catch (err) {
      console.error('Notification permission error:', err);
      return false;
    }
  },

  isEnabled() {
    return 'Notification' in window && Notification.permission === 'granted';
  },

  show(title, options = {}) {
    if (!this.isEnabled()) return;
    
    const defaultOptions = {
      icon: 'icons/icon.svg',
      badge: 'icons/icon.svg',
      vibrate: [100, 50, 100],
      ...options
    };
    
    try {
      new Notification(title, defaultOptions);
    } catch (err) {
      console.error('Notification error:', err);
    }
  },

  // Schedule a single reminder
  scheduleReminder(reminder) {
    if (!reminder.enabled || !this.isEnabled()) return;
    
    const [hours, minutes] = reminder.time.split(':').map(Number);
    const now = new Date();
    const scheduled = new Date();
    scheduled.setHours(hours, minutes, 0, 0);
    
    // If time already passed today, schedule for tomorrow
    if (scheduled <= now) {
      scheduled.setDate(scheduled.getDate() + 1);
    }
    
    // Check if this reminder should fire on this day
    const dayOfWeek = scheduled.getDay();
    if (!reminder.days.includes(dayOfWeek)) {
      // Find next day this reminder should fire
      let daysAhead = 1;
      while (daysAhead <= 7) {
        const nextDay = (dayOfWeek + daysAhead) % 7;
        if (reminder.days.includes(nextDay)) {
          scheduled.setDate(scheduled.getDate() + daysAhead);
          break;
        }
        daysAhead++;
      }
    }
    
    const delay = scheduled - now;
    
    // Clear existing timeout for this reminder
    if (this.scheduledReminders.has(reminder.id)) {
      clearTimeout(this.scheduledReminders.get(reminder.id));
    }
    
    const timeoutId = setTimeout(() => {
      const pending = StorageManager.getPendingWords();
      this.show('English Reminder', {
        body: pending.length > 0 
          ? reminder.message + ` (${pending.length} palabras pendientes)`
          : reminder.message,
        tag: `reminder-${reminder.id}`
      });
      
      // Reschedule for next occurrence
      this.scheduleReminder(reminder);
    }, delay);
    
    this.scheduledReminders.set(reminder.id, timeoutId);
  },

  // Schedule all active reminders
  scheduleAllReminders() {
    if (!this.isEnabled()) return;
    
    // Clear all existing scheduled reminders
    this.scheduledReminders.forEach((timeoutId) => clearTimeout(timeoutId));
    this.scheduledReminders.clear();
    
    const reminders = StorageManager.getReminders();
    reminders.forEach(reminder => {
      if (reminder.enabled) {
        this.scheduleReminder(reminder);
      }
    });
  },

  // Schedule daily reminders (legacy support)
  scheduleDailyReminder(hour = 9, minutes = 0) {
    // Use new system if there are custom reminders
    const reminders = StorageManager.getReminders();
    if (reminders.length > 0) {
      this.scheduleAllReminders();
      return;
    }
    
    // Fallback: create a default reminder
    this.scheduleReminder({
      id: 'default-daily',
      time: `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
      message: '¡Hora de practicar! 📚',
      enabled: true,
      days: [0, 1, 2, 3, 4, 5, 6]
    });
  },

  // Show achievement notification
  showAchievement(message) {
    this.show('¡Logro desbloqueado! 🎉', {
      body: message,
      tag: 'achievement'
    });
  },

  // Show streak warning
  showStreakWarning(streak) {
    this.show('English Reminder', {
      body: `¡No pierdas tu racha de ${streak} días! 💪 Practica ahora`,
      tag: 'streak-warning'
    });
  }
};

window.NotificationManager = NotificationManager;