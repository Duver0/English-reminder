const App = {
  currentScreen: 'welcome',
  sessionStartTime: null,

  init() {
    // Initialize notification manager
    NotificationManager.init();
    
    // Initialize components
    WelcomeComponent.init((name) => this.onWelcomeComplete(name));
    SelectorComponent.init((wordCount) => this.onSessionSelect(wordCount));
    PracticeComponent.init((summary) => this.onPracticeComplete(summary));
    SummaryComponent.init();
    SettingsComponent.init(() => this.showScreen('selector'));
    
    // Setup summary buttons
    document.getElementById('new-session-btn').addEventListener('click', () => this.showScreen('selector'));
    document.getElementById('home-btn').addEventListener('click', () => this.showScreen('selector'));
    
    // Setup install button
    this.setupInstallPrompt();
    
    // Check if user already exists
    this.checkExistingUser();
  },

  checkExistingUser() {
    if (StorageManager.isFirstTime()) {
      this.showScreen('welcome');
    } else {
      // User exists, go to selector
      NotificationManager.requestPermission().then(granted => {
        if (granted) {
          NotificationManager.scheduleDailyReminder(9, 0);
          NotificationManager.scheduleAllReminders();
        } else if (NotificationManager.hasPreviouslyDenied()) {
          // User previously denied permission - skip scheduling
          console.log('Notification permission denied - skipping reminders');
        }
        // If permission is 'default' (shouldn't happen here but safety check)
        // reminders won't be scheduled until permission is granted
      });
      this.showScreen('selector');
    }
  },

  showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    
    // Show target screen
    const screen = document.getElementById(`${screenId}-screen`);
    if (screen) {
      screen.classList.add('active');
      this.currentScreen = screenId;
      
      // Screen-specific setup
      if (screenId === 'selector') {
        SelectorComponent.show();
      }
      if (screenId === 'settings') {
        SettingsComponent.show();
      }
    }
  },

  onWelcomeComplete(name) {
    this.showScreen('selector');
    
    // Request notification permission after first session
    setTimeout(() => {
      NotificationManager.requestPermission().then(granted => {
        if (granted) {
          NotificationManager.scheduleDailyReminder(9, 0);
          NotificationManager.scheduleAllReminders();
        } else if (NotificationManager.hasPreviouslyDenied()) {
          // User previously denied permission - show warning
          console.log('Notification permission denied - reminders disabled');
        }
      });
    }, 1000);
  },

  onSessionSelect(data) {
    // data: { words: selectedWords, mixSettings: {totalWords, newWords, reviewWords, selectedWords} }
    const { words, mixSettings } = data;
    this.sessionStartTime = Date.now();
    this.showScreen('practice');
    PracticeComponent.start(mixSettings.totalWords, mixSettings.newWords, mixSettings.reviewWords, words);
  },

  onPracticeComplete(summary) {
    this.showScreen('summary');
    SummaryComponent.show(summary);
    
    // Check for achievements
    const data = StorageManager.getData();
    if (data && data.stats) {
      this.checkAchievements(data.stats);
    }
  },

  checkAchievements(stats) {
    const milestones = [10, 25, 50, 100, 200, 300];
    if (milestones.includes(stats.totalWordsLearned)) {
      NotificationManager.showAchievement(
        `¡Has aprendido ${stats.totalWordsLearned} palabras! Sigue así Excelente progreso`
      );
    }
  },

  setupInstallPrompt() {
    let deferredPrompt = null;
    const installBtn = document.getElementById('install-btn');
    
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      installBtn.style.display = 'flex';
    });
    
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        installBtn.style.display = 'none';
      }
      deferredPrompt = null;
    });
    
    window.addEventListener('appinstalled', () => {
      installBtn.style.display = 'none';
      deferredPrompt = null;
    });
  }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => App.init());

window.App = App;