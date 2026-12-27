const WelcomeComponent = {
  /** Cualquier botón con data-account abre el formulario de cuenta en ese modo */
  init(onAccount) {
    document.querySelectorAll('[data-account]').forEach(btn => {
      btn.addEventListener('click', () => onAccount(btn.dataset.account));
    });
  }
};

window.WelcomeComponent = WelcomeComponent;
