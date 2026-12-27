/**
 * SyncManager - Cuenta de usuario y copia del progreso en Supabase.
 *
 * Estados: 'guest' (sin cuenta), 'saving', 'saved', 'pending' (falta enviar)
 * y 'expired' (hay que volver a iniciar sesión).
 */
const SyncManager = {
  client: null,
  status: 'guest',
  signingOut: false,
  running: null,
  again: false,
  timer: null,

  init({ onStatus, onAccountOpened, onDataChanged, onPasswordRecovery }) {
    Object.assign(this, { onStatus, onAccountOpened, onDataChanged, onPasswordRecovery });
    if (StorageManager.accountId()) this.status = 'pending';

    const config = window.APP_CONFIG || {};
    if (!window.supabase || !config.supabaseUrl) return;
    this.client = window.supabase.createClient(config.supabaseUrl, config.supabaseKey);

    // Supabase pide no llamar a su cliente dentro de este aviso, por eso el setTimeout
    this.client.auth.onAuthStateChange((event, session) => {
      setTimeout(() => this.handleAuth(event, session), 0);
    });

    StorageManager.onChange = () => this.schedule();
    window.addEventListener('online', () => this.sync());
    document.addEventListener('visibilitychange', () => this.sync());
  },

  handleAuth(event, session) {
    if (session && !this.signingOut) {
      const user = session.user;
      if (StorageManager.accountId() !== user.id) {
        const fallback = (user.email || '').split('@')[0];
        StorageManager.openAccount(user.id, (user.user_metadata || {}).name || fallback);
        this.onAccountOpened();
      }
      this.sync();
    } else if (!session && StorageManager.accountId() && !this.signingOut && navigator.onLine) {
      this.setStatus('expired');
    }
    if (event === 'PASSWORD_RECOVERY') this.onPasswordRecovery();
  },

  setStatus(status) {
    this.status = status;
    if (this.onStatus) this.onStatus(status);
  },

  /** Agrupa cambios seguidos en un solo envío */
  schedule() {
    if (!StorageManager.accountId()) return;
    if (this.status !== 'expired') this.setStatus('pending');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.sync(), 1500);
  },

  /** Envía y trae cambios. Devuelve true si la cuenta quedó al día. */
  async sync() {
    if (!this.client || !StorageManager.accountId()) return false;
    if (this.running) {
      this.again = true;
      return this.running;
    }
    clearTimeout(this.timer);
    this.running = (async () => {
      let ok;
      do {
        this.again = false;
        ok = await this.syncOnce();
      } while (ok && this.again);
      return ok;
    })();
    try {
      return await this.running;
    } finally {
      this.running = null;
    }
  },

  async syncOnce() {
    const accountId = StorageManager.accountId();
    try {
      const { data: auth, error: authError } = await this.client.auth.getSession();
      if (!auth.session || auth.session.user.id !== accountId) {
        this.setStatus(authError || !navigator.onLine ? 'pending' : 'expired');
        return false;
      }
      this.setStatus('saving');

      // Si otro equipo guarda justo entre la lectura y la escritura, se reintenta
      for (let attempt = 0; attempt < 4; attempt++) {
        const { data: row, error } = await this.client
          .from('user_progress').select('data, version').eq('user_id', accountId).maybeSingle();
        if (error) throw error;
        if (StorageManager.accountId() !== accountId) return false;

        const local = StorageManager.getData();
        const remote = row ? Learning.normalize(row.data) : null;
        const merged = Learning.merge(local, remote);
        if (Learning.fingerprint(merged) !== Learning.fingerprint(local)) {
          StorageManager.write(merged);
          this.onDataChanged();
        }
        if (remote && Learning.fingerprint(merged) === Learning.fingerprint(remote)) {
          this.setStatus('saved');
          return true;
        }

        const table = this.client.from('user_progress');
        const { data: written, error: writeError } = await (row
          ? table.update({ data: merged, version: row.version + 1, updated_at: new Date().toISOString() })
            .eq('user_id', accountId).eq('version', row.version).select('version')
          : table.insert({ user_id: accountId, data: merged }).select('version'));
        if (writeError && writeError.code !== '23505') throw writeError;
        if (written && written.length) {
          this.setStatus('saved');
          return true;
        }
      }
      throw new Error('No se pudo guardar después de varios intentos');
    } catch (e) {
      console.warn('Sincronización pendiente:', e.message || e);
      this.setStatus('pending');
      return false;
    }
  },

  redirectUrl() {
    return location.origin + location.pathname;
  },

  /** Ejecuta una acción de cuenta y devuelve { data } o { message } en español */
  async run(action) {
    if (!this.client) return { message: 'Las cuentas no están disponibles ahora. Puedes practicar sin cuenta.' };
    try {
      const { data, error } = await action(this.client.auth);
      return error ? { message: this.explain(error) } : { data };
    } catch (e) {
      return { message: this.explain(e) };
    }
  },

  async signUp(name, email, password) {
    const result = await this.run(auth => auth.signUp({
      email, password, options: { data: { name }, emailRedirectTo: this.redirectUrl() }
    }));
    if (result.message) return result;
    const { user, session } = result.data;
    // Supabase no dice que el correo ya existe, pero devuelve la cuenta sin identidades
    if (!session && user && user.identities && user.identities.length === 0) {
      return { message: this.explain({ code: 'user_already_exists' }) };
    }
    return { needsConfirmation: !session, session };
  },

  signIn(email, password) {
    return this.run(auth => auth.signInWithPassword({ email, password }));
  },

  sendPasswordReset(email) {
    return this.run(auth => auth.resetPasswordForEmail(email, { redirectTo: this.redirectUrl() }));
  },

  changePassword(password) {
    return this.run(auth => auth.updateUser({ password }));
  },

  /** Cierra la sesión y quita de este equipo la copia de la cuenta */
  async signOut() {
    this.signingOut = true;
    clearTimeout(this.timer);
    try {
      if (this.client) await this.client.auth.signOut({ scope: 'local' });
    } catch (e) {
      console.warn('Error al cerrar sesión:', e);
    } finally {
      StorageManager.closeAccount();
      this.signingOut = false;
      this.setStatus('guest');
    }
  },

  explain(error) {
    const messages = {
      invalid_credentials: 'El correo o la contraseña no coinciden.',
      email_not_confirmed: 'Falta confirmar tu correo. Abre el enlace que te enviamos.',
      user_already_exists: 'Ya hay una cuenta con ese correo. Inicia sesión.',
      email_exists: 'Ya hay una cuenta con ese correo. Inicia sesión.',
      weak_password: 'Esa contraseña es muy débil. Usa una más larga.',
      same_password: 'La contraseña nueva debe ser distinta de la anterior.',
      email_address_invalid: 'Ese correo no es válido.',
      email_address_not_authorized: 'Todavía no podemos enviar correos a esa dirección.',
      over_email_send_rate_limit: 'Se enviaron muchos correos. Espera un rato e inténtalo de nuevo.',
      over_request_rate_limit: 'Hubo muchos intentos. Espera unos minutos.'
    };
    if (messages[error.code]) return messages[error.code];
    if (error.name === 'AuthRetryableFetchError' || !navigator.onLine) {
      return 'No hay conexión con el servidor. Inténtalo de nuevo en un momento.';
    }
    return 'Algo salió mal. Inténtalo de nuevo.';
  }
};

window.SyncManager = SyncManager;
