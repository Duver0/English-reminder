const App = {
  currentScreen: 'welcome',

  init() {
    WelcomeComponent.init((mode) => this.openAccountForm(mode));
    AccountComponent.init({
      onBack: () => this.goHome(),
      onGuest: (name) => {
        StorageManager.startGuest(name);
        this.goHome();
      },
      onSignedIn: (session) => {
        SyncManager.handleAuth('SIGNED_IN', session);
        this.goHome();
      },
      onPasswordChanged: () => this.goHome()
    });
    SelectorComponent.init({
      onStart: (plan) => {
        this.showScreen('practice');
        PracticeComponent.start(plan);
      },
      onSettings: () => this.showScreen('settings'),
      onAccount: (mode) => this.openAccountForm(mode)
    });
    PracticeComponent.init({
      onComplete: (summary) => {
        this.showScreen('summary');
        SummaryComponent.show(summary);
      },
      onExit: () => this.goHome()
    });
    SettingsComponent.init({
      onBack: () => this.goHome(),
      onSignedOut: () => this.goHome()
    });
    document.getElementById('new-session-btn').addEventListener('click', () => {
      this.showScreen('practice');
      PracticeComponent.start(SelectorComponent.plan());
    });
    document.getElementById('home-btn').addEventListener('click', () => this.goHome());

    this.setupInstallPrompt();

    // Los enlaces de los correos vuelven aquí; si vencieron, el error llega en la dirección
    const linkError = new URLSearchParams(location.hash.slice(1)).get('error_code');
    SyncManager.init({
      onStatus: () => {
        if (this.currentScreen === 'selector') SelectorComponent.renderStatus();
        if (this.currentScreen === 'settings') SettingsComponent.renderAccount();
      },
      onAccountOpened: () => this.goHome(),
      onDataChanged: () => {
        // No se interrumpe una práctica en curso
        if (this.currentScreen === 'selector') SelectorComponent.show();
        if (this.currentScreen === 'settings') SettingsComponent.show();
        NotificationManager.scheduleAll();
      },
      onPasswordRecovery: () => this.openAccountForm('reset')
    });

    this.goHome();
    if (linkError) {
      history.replaceState(null, '', location.pathname);
      this.openAccountForm('signin');
      AccountComponent.setMessage('Ese enlace ya no sirve. Inicia sesión o pide uno nuevo.');
    }
  },

  /** Inicio si ya hay progreso guardado; si no, la bienvenida */
  goHome() {
    this.showScreen(StorageManager.getData() ? 'selector' : 'welcome');
    NotificationManager.scheduleAll();
  },

  openAccountForm(mode) {
    this.showScreen('account');
    AccountComponent.show(mode);
  },

  showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === `${name}-screen`));
    this.currentScreen = name;
    window.scrollTo(0, 0);
    if (name === 'selector') SelectorComponent.show();
    if (name === 'settings') SettingsComponent.show();
  },

  setupInstallPrompt() {
    const btn = document.getElementById('install-btn');
    let prompt = null;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      prompt = e;
      btn.classList.remove('hidden');
    });
    btn.addEventListener('click', async () => {
      if (!prompt) return;
      prompt.prompt();
      await prompt.userChoice;
      prompt = null;
      btn.classList.add('hidden');
    });
    window.addEventListener('appinstalled', () => btn.classList.add('hidden'));
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());

window.App = App;
