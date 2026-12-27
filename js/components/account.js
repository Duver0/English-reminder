const AccountComponent = {
  MODES: {
    guest: {
      title: '¿Cómo te llamas?',
      desc: 'Tu progreso se guardará solo en este equipo. Puedes crear una cuenta después sin perderlo.',
      fields: ['name'],
      submit: 'Comenzar',
      links: []
    },
    signup: {
      title: 'Crear cuenta',
      desc: 'Tu progreso te sigue en cualquier equipo.',
      fields: ['username', 'password', 'email'],
      submit: 'Crear cuenta',
      links: [['signin', 'Ya tengo cuenta']]
    },
    signin: {
      title: 'Iniciar sesión',
      desc: 'Entra para seguir donde quedaste.',
      fields: ['username', 'password'],
      submit: 'Entrar',
      links: [['forgot', 'Olvidé mi contraseña'], ['signup', 'Crear una cuenta']]
    },
    forgot: {
      title: 'Recuperar contraseña',
      desc: 'Escribe el correo de recuperación de tu cuenta y te enviaremos un enlace.',
      fields: ['email'],
      submit: 'Enviar enlace',
      links: [['signin', 'Volver a iniciar sesión']]
    },
    email: {
      title: 'Correo de recuperación',
      desc: 'Lo usaremos solo si olvidas tu contraseña. Confirma la contraseña actual para guardarlo.',
      fields: ['email', 'password'],
      submit: 'Guardar correo',
      links: []
    },
    reset: {
      title: 'Nueva contraseña',
      desc: 'Elige la contraseña que usarás desde ahora.',
      fields: ['password'],
      submit: 'Guardar contraseña',
      links: []
    }
  },

  init({ onBack, onGuest, onSignedIn, onSaved }) {
    Object.assign(this, { onGuest, onSignedIn, onSaved });
    this.form = document.getElementById('account-form');
    this.message = document.getElementById('account-message');
    this.submitBtn = document.getElementById('account-submit');
    this.inputs = {
      name: document.getElementById('account-name'),
      username: document.getElementById('account-username'),
      email: document.getElementById('account-email'),
      password: document.getElementById('account-password')
    };
    const toggle = document.getElementById('password-toggle');
    toggle.addEventListener('click', () => {
      const visible = this.inputs.password.type === 'text';
      this.inputs.password.type = visible ? 'password' : 'text';
      toggle.textContent = visible ? 'Mostrar' : 'Ocultar';
    });
    document.getElementById('account-back-btn').addEventListener('click', onBack);
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.submit();
    });
  },

  show(mode) {
    const config = this.MODES[mode];
    this.mode = mode;
    document.getElementById('account-title').textContent = config.title;
    document.getElementById('account-desc').textContent = config.desc;
    this.submitBtn.textContent = config.submit;
    this.submitBtn.disabled = false;
    this.setMessage('');

    document.querySelectorAll('#account-form [data-field]').forEach(group => {
      group.classList.toggle('hidden', !config.fields.includes(group.dataset.field));
    });
    this.inputs.password.value = '';
    const isNewPassword = mode === 'signup' || mode === 'reset';
    this.inputs.password.autocomplete = isNewPassword ? 'new-password' : 'current-password';
    document.getElementById('password-hint').classList.toggle('hidden', !isNewPassword);
    const optional = mode === 'signup';
    document.getElementById('email-label').textContent = optional ? 'Correo de recuperación (opcional)' : 'Correo';
    document.getElementById('email-hint').classList.toggle('hidden', !optional);
    const data = StorageManager.getData();
    if (data && !this.inputs.name.value) this.inputs.name.value = data.user.name;

    const links = document.getElementById('account-links');
    links.replaceChildren(...config.links.map(([target, label]) => {
      const link = document.createElement('button');
      link.className = 'btn-link';
      link.textContent = label;
      link.addEventListener('click', () => this.show(target));
      return link;
    }));
    this.inputs[config.fields[0]].focus();
  },

  setMessage(text, ok = false) {
    this.message.textContent = text;
    this.message.classList.toggle('ok', ok);
  },

  /** Devuelve [campo, mensaje] del primer dato inválido */
  findError(values) {
    const { fields } = this.MODES[this.mode];
    if (fields.includes('name') && values.name.length < 2) return ['name', 'Escribe tu nombre (mínimo 2 letras).'];
    if (fields.includes('username') && !/^[a-z0-9_.-]{3,20}$/i.test(values.username)) {
      return ['username', SyncManager.explain({ code: 'invalid_username' })];
    }
    const needsEmail = fields.includes('email') && (values.email || this.mode !== 'signup');
    if (needsEmail && !/^\S+@\S+\.\S+$/.test(values.email)) return ['email', 'Escribe un correo válido.'];
    if (fields.includes('password')) {
      if (!values.password) return ['password', 'Escribe tu contraseña.'];
      if ((this.mode === 'signup' || this.mode === 'reset') && values.password.length < 8) {
        return ['password', 'La contraseña debe tener mínimo 8 caracteres.'];
      }
    }
    return null;
  },

  async submit() {
    const mode = this.mode;
    const values = {
      name: this.inputs.name.value.trim(),
      username: this.inputs.username.value.trim(),
      email: this.inputs.email.value.trim(),
      password: this.inputs.password.value
    };
    const error = this.findError(values);
    if (error) {
      this.setMessage(error[1]);
      this.inputs[error[0]].focus();
      return;
    }
    if (mode === 'guest') {
      this.onGuest(values.name);
      return;
    }

    this.setMessage('');
    this.submitBtn.disabled = true;
    this.submitBtn.textContent = 'Un momento…';
    let result;
    if (mode === 'signup') result = await SyncManager.signUp(values.username, values.password, values.email);
    if (mode === 'signin') result = await SyncManager.signIn(values.username, values.password);
    if (mode === 'email') result = await SyncManager.setRecoveryEmail(values.password, values.email);
    if (mode === 'forgot') result = await SyncManager.sendPasswordReset(values.email);
    if (mode === 'reset') result = await SyncManager.changePassword(values.password);
    if (this.mode !== mode) return;

    this.submitBtn.disabled = false;
    this.submitBtn.textContent = this.MODES[mode].submit;
    if (result.message) this.setMessage(result.message);
    else if (mode === 'forgot') this.setMessage(`Si hay una cuenta con ${values.email}, te llegará un enlace.`, true);
    else if (mode === 'reset' || mode === 'email') this.onSaved();
    else this.onSignedIn(result.data.session);
  }
};

window.AccountComponent = AccountComponent;
