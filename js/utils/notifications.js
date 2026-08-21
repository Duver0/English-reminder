const NotificationManager = {
  init() {
    this.permission = 'Notification' in window ? Notification.permission : 'denied';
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
      icon: 'icons/icon-192x192.png',
      badge: 'icons/icon-192x192.png',
      vibrate: [100, 50, 100],
      ...options
    };

    try {
      new Notification(title, defaultOptions);
    } catch (err) {
      console.error('Notification error:', err);
    }
  },

  showDailyReminder(pendingWords) {
    if (pendingWords > 0) {
      this.show('English Reminder', {
        body: `¡Hora de practicar! 📚 Tienes ${pendingWords} palabras pendientes`,
        tag: 'daily-reminder'
      });
    }
  },

  showStreakWarning(streak) {
    this.show('English Reminder', {
      body: `¡No pierdas tu racha de ${streak} días! 💪 Practica ahora`,
      tag: 'streak-warning'
    });
  },

  showAchievement(message) {
    this.show('¡Logro desbloqueado! 🎉', {
      body: message,
      tag: 'achievement'
    });
  },

  scheduleDailyReminder(hour = 9, minutes = 0) {
    if (!this.isEnabled()) return;

    const now = new Date();
    const scheduled = new Date();
    scheduled.setHours(hour, minutes, 0, 0);

    if (scheduled <= now) {
      scheduled.setDate(scheduled.getDate() + 1);
    }

    const delay = scheduled - now;

    setTimeout(() => {
      const data = StorageManager.getData();
      if (data) {
        const pending = StorageManager.getPendingWords();
        this.showDailyReminder(pending.length);
      }
      // Reschedule for next day
      this.scheduleDailyReminder(hour, minutes);
    }, delay);
  }
};

window.NotificationManager = NotificationManager;
