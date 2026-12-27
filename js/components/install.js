/**
 * InstallComponent - Botón para instalar la app desde la web.
 *
 * Solo el navegador puede instalar, y cada uno lo permite de forma distinta:
 *   - Chrome y similares avisan con "beforeinstallprompt" y basta un toque.
 *   - Brave en Android no puede instalar apps web, solo crear accesos directos
 *     (github.com/brave/brave-browser/issues/7357), así que se pasa a Chrome.
 *   - iPhone no deja instalar desde un botón: hay que mostrar los pasos.
 */
const InstallComponent = {
  // Chrome puede tardar unos 30 segundos de uso en permitir la instalación
  WAIT_MS: 45000,
  prompt: null,

  init() {
    this.buttons = document.querySelectorAll('[data-install]');
    this.dialog = document.getElementById('install-dialog');
    this.text = document.getElementById('install-text');
    this.actionBtn = document.getElementById('install-action-btn');

    this.buttons.forEach(btn => btn.addEventListener('click', () => this.start()));
    document.getElementById('install-close-btn').addEventListener('click', () => this.dialog.close());
    this.dialog.addEventListener('close', () => clearTimeout(this.waitTimer));

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.prompt = e;
      if (this.dialog.open && this.canInstallHere()) this.showReady();
    });
    window.addEventListener('appinstalled', () => {
      this.prompt = null;
      if (this.dialog.open) this.dialog.close();
      this.toggleButtons(false);
    });
    this.toggleButtons(!this.isInstalled());

    // Al llegar desde otro navegador se sigue donde iba
    if (new URLSearchParams(location.search).has('instalar')) {
      history.replaceState(null, '', location.pathname + location.hash);
      if (!this.isInstalled()) this.explain();
    }
  },

  toggleButtons(visible) {
    this.buttons.forEach(btn => btn.classList.toggle('hidden', !visible));
    document.getElementById('install-section').classList.toggle('hidden', !visible);
  },

  isInstalled() {
    return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  },

  isAndroid() {
    return /Android/.test(navigator.userAgent);
  },

  isIOS() {
    // El iPad se presenta como Mac, pero con pantalla táctil
    return /iPhone|iPad/.test(navigator.userAgent)
      || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  },

  isChrome() {
    const brands = (navigator.userAgentData && navigator.userAgentData.brands) || [];
    return brands.some(b => b.brand === 'Google Chrome');
  },

  canInstallHere() {
    return !(navigator.brave && this.isAndroid());
  },

  start() {
    if (this.prompt && this.canInstallHere()) this.install();
    else this.explain();
  },

  async install() {
    // Cada aviso del navegador sirve una sola vez
    const prompt = this.prompt;
    this.prompt = null;
    if (this.dialog.open) this.dialog.close();
    prompt.prompt();
    await prompt.userChoice;
  },

  explain() {
    if (this.prompt && this.canInstallHere()) this.showReady();
    else if (this.isIOS()) {
      this.show('En iPhone y iPad solo se instala desde el navegador: toca Compartir y luego "Agregar a inicio".');
    } else if (this.isChrome()) this.showWaiting();
    else if (this.isAndroid()) this.showOpenInChrome();
    else this.show('Este navegador no permite instalar la app. Ábrela en Chrome o Edge y toca este mismo botón.');
  },

  show(text, action = null) {
    this.text.textContent = text;
    this.actionBtn.classList.toggle('hidden', !action);
    if (action) {
      this.actionBtn.textContent = action.label;
      this.actionBtn.onclick = action.run;
    }
    if (!this.dialog.open) this.dialog.showModal();
  },

  showReady() {
    clearTimeout(this.waitTimer);
    this.show('Todo listo. Ábrela desde tu pantalla de inicio, también sin conexión.', {
      label: 'Instalar ahora',
      run: () => this.install()
    });
  },

  showWaiting() {
    this.show('Preparando la instalación. Puede tardar unos 30 segundos; deja abierta esta ventana.');
    clearTimeout(this.waitTimer);
    this.waitTimer = setTimeout(() => {
      this.show('Chrome no ofrece la instalación. Si ya tienes la app, búscala entre tus aplicaciones; si no, recarga la página e inténtalo otra vez.');
    }, this.WAIT_MS);
  },

  showOpenInChrome() {
    // Cada navegador guarda sus propios datos: el progreso solo viaja con la cuenta
    const progress = StorageManager.accountId()
      ? 'Entra allí con tu usuario y verás tu progreso.'
      : 'Para llevar tu progreso, crea antes una cuenta y entra allí con ella.';
    this.show(`Este navegador no puede instalar la app. En Chrome se instala con un toque. ${progress}`, {
      label: 'Abrir en Chrome',
      run: () => {
        location.href = this.chromeUrl();
        this.dialog.close();
      }
    });
  },

  /** Enlace que Android abre en Chrome; si no está instalado, lleva a la tienda */
  chromeUrl() {
    const store = encodeURIComponent('https://play.google.com/store/apps/details?id=com.android.chrome');
    return `intent://${location.host}${location.pathname}?instalar=1#Intent;scheme=${location.protocol.slice(0, -1)};`
      + `package=com.android.chrome;S.browser_fallback_url=${store};end`;
  }
};

window.InstallComponent = InstallComponent;
