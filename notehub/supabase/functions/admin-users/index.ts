// NoteHub account management. Accounts are created only by an owner from the
// app's control panel; self sign-up stays off. The service-role key never
// leaves this function: the caller is checked against the profiles table first.
//
// POST { action: 'create', name, username, password, role }
// POST { action: 'reset-password', username, password }
// POST { action: 'delete', username }
// POST { action: 'set-disabled', username, disabled }
import { createClient } from 'npm:@supabase/supabase-js@2';

const DOMAIN = 'notehub.users';
const ROLES = ['owner', 'editor', 'viewer', 'advisor'];

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' }
  });
}

// Supabase projects carry either the legacy service_role JWT or the newer
// secret-key set; accept whichever this project has.
function serviceKey() {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  const raw = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const first = parsed.default || Object.values(parsed)[0];
      if (first) return String(first);
    } catch (_e) { return raw; }
  }
  return '';
}

function clean(v: unknown) {
  return String(v == null ? '' : v).trim();
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  const url = Deno.env.get('SUPABASE_URL')!;
  const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
  const service = serviceKey();
  const auth = req.headers.get('Authorization') || '';

  try {
    const caller = createClient(url, anon, { global: { headers: { Authorization: auth } } });
    const { data: who, error: whoErr } = await caller.auth.getUser();
    if (whoErr || !who?.user) return json({ error: 'يجب تسجيل الدخول' }, 401);

    const admin = createClient(url, service, { auth: { persistSession: false } });
    const { data: me } = await admin
      .from('profiles').select('id, role, disabled').eq('id', who.user.id).maybeSingle();
    if (!me || me.role !== 'owner' || me.disabled) {
      return json({ error: 'إنشاء الحسابات للمالك فقط' }, 403);
    }

    const body = await req.json().catch(() => ({}));
    const action = clean(body.action) || 'create';

    if (action === 'create') {
      const username = clean(body.username).toLowerCase();
      const password = String(body.password || '');
      const name = clean(body.name);
      const role = ROLES.includes(clean(body.role)) ? clean(body.role) : 'editor';
      if (!/^[a-z0-9._-]{3,}$/.test(username)) return json({ error: 'اسم المستخدم غير صالح' }, 400);
      if (password.length < 8) return json({ error: 'كلمة المرور 8 أحرف على الأقل' }, 400);
      if (!name) return json({ error: 'اكتب الاسم' }, 400);

      const { data: taken } = await admin.from('profiles').select('id').eq('username', username).maybeSingle();
      if (taken) return json({ error: 'اسم المستخدم موجود بالفعل' }, 409);

      const email = `${username}@${DOMAIN}`;
      const { data: made, error: makeErr } = await admin.auth.admin.createUser({
        email, password, email_confirm: true, user_metadata: { username, name }
      });
      if (makeErr) return json({ error: makeErr.message }, 400);

      const { error: profErr } = await admin.from('profiles').insert({
        id: made.user.id, username, name, role, is_ai: false, disabled: false
      });
      if (profErr) {
        await admin.auth.admin.deleteUser(made.user.id);
        return json({ error: profErr.message }, 400);
      }
      return json({ id: made.user.id, username, name, role });
    }

    const username = clean(body.username).toLowerCase();
    if (!username) return json({ error: 'اسم المستخدم مطلوب' }, 400);
    const { data: target } = await admin.from('profiles').select('id, username, role').eq('username', username).maybeSingle();
    if (!target) return json({ error: 'لا يوجد حساب بهذا الاسم' }, 404);

    if (action === 'reset-password') {
      const password = String(body.password || '');
      if (password.length < 8) return json({ error: 'كلمة المرور 8 أحرف على الأقل' }, 400);
      const { error } = await admin.auth.admin.updateUserById(target.id, { password });
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true, id: target.id, username: target.username });
    }

    if (action === 'set-disabled') {
      if (target.role === 'owner') return json({ error: 'لا يمكن تعطيل حساب مالك' }, 400);
      const disabled = !!body.disabled;
      const { error } = await admin.from('profiles').update({ disabled }).eq('id', target.id);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true, id: target.id, disabled });
    }

    if (action === 'delete') {
      if (target.role === 'owner') return json({ error: 'لا يمكن حذف حساب مالك' }, 400);
      const { error } = await admin.auth.admin.deleteUser(target.id);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true, deleted: target.id });
    }

    return json({ error: 'action غير معروف' }, 400);
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
