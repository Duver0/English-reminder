// Cuentas con nombre de usuario y contraseña.
//
// Supabase Auth identifica las cuentas por correo. Esta función busca el correo que
// corresponde a un nombre de usuario sin mostrarlo nunca a quien pregunta. Las cuentas
// sin correo de recuperación usan uno interno que no existe (dominio .invalid).
import { createClient } from 'npm:@supabase/supabase-js@2.121.0';

const url = Deno.env.get('SUPABASE_URL')!;
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, options);
// Cliente aparte: al iniciar sesión dejaría de actuar como administrador
const publicClient = () => createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, options);

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json'
};
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
const fail = (code: string, status = 400) => reply(status, { code });

const USERNAME = /^[a-z0-9_.-]{3,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
const isInternal = (email: string) => email.endsWith('.invalid');

async function findUser(username: string) {
  const { data: profile, error } = await admin
    .from('profiles').select('user_id').eq('username', username).maybeSingle();
  if (error) throw error;
  if (!profile) return null;
  const { data, error: userError } = await admin.auth.admin.getUserById(profile.user_id);
  if (userError) throw userError;
  return data.user;
}

async function signIn(username: string, password: string) {
  const user = await findUser(username);
  if (!user) return fail('invalid_credentials');
  const { data, error } = await publicClient().auth.signInWithPassword({ email: user.email!, password });
  if (error) return fail(error.code ?? 'unknown', error.status ?? 400);
  const { access_token, refresh_token } = data.session;
  return reply(200, { access_token, refresh_token });
}

async function signUp(username: string, password: string, email: string) {
  if (!USERNAME.test(username)) return fail('invalid_username');
  if (password.length < 8) return fail('weak_password');
  if (email && (!EMAIL.test(email) || isInternal(email))) return fail('email_address_invalid');
  if (await findUser(username)) return fail('username_taken', 409);

  const { data, error } = await admin.auth.admin.createUser({
    email: email || `${crypto.randomUUID()}@sin-correo.invalid`,
    password,
    email_confirm: true,
    user_metadata: { username }
  });
  if (error) return fail(error.code ?? 'unknown', error.status ?? 400);

  // La base de datos decide si dos personas piden el mismo nombre a la vez
  const { error: profileError } = await admin.from('profiles').insert({ user_id: data.user.id, username });
  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id);
    if (profileError.code === '23505') return fail('username_taken', 409);
    throw profileError;
  }
  return signIn(username, password);
}

// Pide la contraseña: quien controla este correo puede recuperar la cuenta
async function setEmail(username: string, password: string, email: string) {
  if (!EMAIL.test(email) || isInternal(email)) return fail('email_address_invalid');
  const user = await findUser(username);
  if (!user) return fail('invalid_credentials');
  const { error: passwordError } = await publicClient().auth
    .signInWithPassword({ email: user.email!, password });
  if (passwordError) return fail(passwordError.code ?? 'unknown', passwordError.status ?? 400);
  const { error } = await admin.auth.admin.updateUserById(user.id, { email, email_confirm: true });
  if (error) return fail(error.code ?? 'unknown', error.status ?? 400);
  return reply(200, { email });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return fail('method_not_allowed', 405);
  try {
    const body = await req.json().catch(() => ({}));
    const username = text(body.username).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const email = text(body.email).toLowerCase();
    if (body.action === 'signup') return await signUp(username, password, email);
    if (body.action === 'signin') return await signIn(username, password);
    if (body.action === 'set-email') return await setEmail(username, password, email);
    return fail('unknown_action');
  } catch (error) {
    console.error(error);
    return fail('unknown', 500);
  }
});
