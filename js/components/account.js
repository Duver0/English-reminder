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
      fields: ['name', 'email', 'password'],
      submit: 'Crear cuenta',
      links: [['signin', 'Ya tengo cuenta']]
    },
    signin: {
      title: 'Iniciar sesión',
      desc: 'Entra para seguir donde quedaste.',
      fields: ['email', 'password'],
      submit: 'Entrar',
      links: [['forgot', 'Olvidé mi contraseña'], ['signup', 'Crear una cuenta']]
    },
    forgot: {
      title: 'Recuperar contraseña',
      desc: 'Te enviaremos un enlace para elegir una nueva.',
      fields: ['email'],
      submit: 'Enviar enlace',
      links: [['signin', 'Volver a iniciar sesión']]
    },
    reset: {
      title: 'Nueva contraseña',
      desc: 'Elige la contraseña que usarás desde ahora.',
      fields: ['password'],
      submit: 'Guardar contraseña',
      links: []
    }
  },

  init({ onBack, onGuest, onSignedIn, onPasswordChanged }) {
    Object.assign(this, { onGuest, onSignedIn, onPasswordChanged });
    this.form = document.getElementById('account-form');
    this.message = document.getElementById('account-message');
    this.submitBtn = document.getElementById('account-submit');
    this.inputs = {
      name: document.getElementById('account-name'),
      email: document.getElementById('account-email'),
      password: document.getElementById('account-password')
    };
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
    this.inputs.password.autocomplete = mode === 'signin' ? 'current-password' : 'new-password';
    document.getElementById('password-hint').classList.toggle('hidden', mode === 'signin');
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
    if (fields.includes('email') && !/^\S+@\S+\.\S+$/.test(values.email)) return ['email', 'Escribe un correo válido.'];
    if (fields.includes('password')) {
      if (!values.password) return ['password', 'Escribe tu contraseña.'];
      if (this.mode !== 'signin' && values.password.length < 8) {
        return ['password', 'La contraseña debe tener mínimo 8 caracteres.'];
      }
    }
    return null;
  },

  async submit() {
    const mode = this.mode;
    const values = {
      name: this.inputs.name.value.trim(),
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
    if (mode === 'signup') result = await SyncManager.signUp(values.name, values.email, values.password);
    if (mode === 'signin') result = await SyncManager.signIn(values.email, values.password);
    if (mode === 'forgot') result = await SyncManager.sendPasswordReset(values.email);
    if (mode === 'reset') result = await SyncManager.changePassword(values.password);
    if (this.mode !== mode) return;

    this.submitBtn.disabled = false;
    this.submitBtn.textContent = this.MODES[mode].submit;
    if (result.message) this.setMessage(result.message);
    else if (mode === 'forgot') this.setMessage(`Si hay una cuenta con ${values.email}, te llegará un enlace.`, true);
    else if (result.needsConfirmation) {
      this.setMessage(`Te enviamos un correo a ${values.email}. Abre el enlace para activar tu cuenta.`, true);
    } else if (mode === 'reset') this.onPasswordChanged();
    else this.onSignedIn(result.session || result.data.session);
  }
};

window.AccountComponent = AccountComponent;
