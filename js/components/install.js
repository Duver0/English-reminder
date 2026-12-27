const InstallComponent = {
  prompt: null,

  init() {
    this.buttons = document.querySelectorAll('[data-install]');
    this.buttons.forEach(btn => btn.addEventListener('click', () => this.install()));
    // El navegador avisa cuando se puede instalar; si ya está instalada, no avisa
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.prompt = e;
      this.render();
    });
    window.addEventListener('appinstalled', () => {
      this.prompt = null;
      this.render();
    });
    this.render();
  },

  isInstalled() {
    return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  },

  async install() {
    if (!this.prompt) return;
    const prompt = this.prompt;
    // Cada aviso del navegador sirve una sola vez
    this.prompt = null;
    prompt.prompt();
    await prompt.userChoice;
    this.render();
  },

  render() {
    this.buttons.forEach(btn => btn.classList.toggle('hidden', !this.prompt));
    document.getElementById('install-section').classList.toggle('hidden', this.isInstalled());
    document.getElementById('install-help').textContent = this.helpText();
  },

  helpText() {
    if (this.prompt) return 'Ábrela desde tu pantalla de inicio, también sin conexión.';
    if (/iPhone|iPad/.test(navigator.userAgent)) {
      return 'En Safari, toca Compartir y luego "Agregar a inicio".';
    }
    return 'Abre el menú de tu navegador (⋮) y elige "Instalar app" o "Agregar a la pantalla principal". Si ya la instalaste, búscala entre tus aplicaciones.';
  }
};

window.InstallComponent = InstallComponent;
